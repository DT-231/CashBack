import pytest

from app.core.config import ConfigError, Settings, load_settings


@pytest.fixture(autouse=True)
def blank_env(monkeypatch):
    """conftest đặt MOCK=1 và SHOPEE_AFF_ID; ở đây cần môi trường trống để thấy giá trị mặc định."""
    for k in ("MOCK", "SHOPEE_AFF_ID", "PORT", "SUB_ID_PAD", "AFF_COOKIE", "SHOPEE_COOKIE"):
        monkeypatch.delenv(k, raising=False)


def test_defaults_are_safe():
    s = Settings()
    assert s.mock is False and s.is_loopback and not s.auth_required
    assert s.aff_campaign == "-" and s.sub_id_pad is True and s.search_engine == "auto"


def test_env_parsing(monkeypatch):
    monkeypatch.setenv("MOCK", "1")
    monkeypatch.setenv("SUB_ID_PAD", "0")
    monkeypatch.setenv("PORT", "9000")
    s = Settings()
    assert s.mock is True and s.sub_id_pad is False and s.port == 9000


def test_legacy_cookie_alias(monkeypatch):
    monkeypatch.setenv("AFF_COOKIE", "a=1")
    assert Settings().shopee_cookie.get_secret_value() == "a=1"
    monkeypatch.setenv("SHOPEE_COOKIE", "b=2")
    assert Settings().shopee_cookie.get_secret_value() == "b=2"


def test_secrets_are_masked_in_repr():
    s = Settings(shopee_cookie="super-secret-cookie", agent_api_key="k" * 20)
    assert "super-secret-cookie" not in repr(s) and "kkkkk" not in repr(s)


def test_env_file_is_lower_priority_than_real_env(tmp_path, monkeypatch):
    f = tmp_path / ".env"
    f.write_text('SHOPEE_AFF_ID="111"\nPORT=1234\n')
    monkeypatch.setenv("PORT", "5555")
    s = load_settings(f)
    assert s.shopee_aff_id == "111" and s.port == 5555


def test_load_settings_without_file(tmp_path):
    assert load_settings(tmp_path / "missing.env").shopee_aff_id == ""
    assert load_settings(None).mock is False


def test_require_reports_missing_names():
    with pytest.raises(ConfigError, match="SHOPEE_AFF_ID.*SHOPEE_COOKIE"):
        Settings().require("shopee_aff_id", "shopee_cookie")
    Settings(shopee_aff_id="1").require("shopee_aff_id")


def test_serving_outside_localhost_requires_ip_salt():
    with pytest.raises(ConfigError, match="IP_SALT"):
        Settings(mock=True, host="0.0.0.0", agent_api_key="k" * 20).validate_for_serving()
    Settings(mock=True, agent_api_key="k" * 20).validate_for_serving()   # localhost: không bắt buộc


def test_serving_outside_localhost_requires_key():
    with pytest.raises(ConfigError, match="AGENT_API_KEY"):
        Settings(mock=True, host="0.0.0.0").validate_for_serving()
    Settings(mock=True, host="0.0.0.0", agent_api_key="k" * 20, ip_salt="i" * 20).validate_for_serving()
    assert Settings(host="0.0.0.0").auth_required and Settings(agent_api_key="x").auth_required


def test_trust_proxy_headers_refused_when_not_loopback():
    with pytest.raises(ConfigError, match="TRUST_PROXY_HEADERS"):
        Settings(mock=True, host="0.0.0.0", trust_proxy_headers=True, agent_api_key="k" * 20,
                 ip_salt="i" * 20).validate_for_serving()
    Settings(mock=True, host="127.0.0.1", trust_proxy_headers=True).validate_for_serving()
    Settings(mock=True, host="0.0.0.0", trust_proxy_headers=False, agent_api_key="k" * 20,
             ip_salt="i" * 20).validate_for_serving()


def test_bff_secret_status_and_warnings():
    assert Settings().visitor_ip_status == "direct" and Settings().startup_warnings() == []
    assert Settings(bff_enabled=True).visitor_ip_status == "missing_secret"
    assert Settings(bff_enabled=True, bff_shared_secret="short").visitor_ip_status == "short_secret"
    assert Settings(bff_enabled=True, bff_shared_secret="x" * 16).visitor_ip_status == "ok"
    assert Settings(bff_enabled=True, bff_shared_secret="x" * 16).startup_warnings() == []
    for kw in ({}, {"bff_shared_secret": "short"}):
        w = Settings(bff_enabled=True, **kw).startup_warnings()
        assert len(w) == 1 and "chung một bộ đếm" in w[0]
        assert "short" not in w[0].replace("quá ngắn", "")     # không in giá trị secret


def test_withdrawals_cannot_be_enabled_without_mandatory_admin_totp():
    import base64
    import os
    key = base64.urlsafe_b64encode(os.urandom(32)).decode()
    with pytest.raises(ConfigError, match="ADMIN_MFA_REQUIRED"):
        Settings(mock=True, withdrawals_enabled=True, bank_enc_key=key, admin_mfa_required=False).validate_for_serving()
    Settings(mock=True, withdrawals_enabled=True, bank_enc_key=key).validate_for_serving()
    Settings(mock=True, withdrawals_enabled=False, admin_mfa_required=False).validate_for_serving()      # tắt cờ chỉ được khi chưa rút tiền
    assert Settings().admin_mfa_required is True                                           # mặc định BẬT
def test_main_refuses_to_start_when_withdrawals_enabled_and_db_user_is_privileged(monkeypatch):
    from app import main_api
    from app.core import db as dbmod
    started = {}
    import base64
    import os
    key = base64.urlsafe_b64encode(os.urandom(32)).decode()
    monkeypatch.setattr(main_api, "load_settings", lambda: _full(withdrawals_enabled=True, bank_enc_key=key, database_url="postgresql://x"))
    monkeypatch.setattr(dbmod, "make_engine", lambda s: type("E", (), {"dispose": lambda self: None})())
    monkeypatch.setattr("uvicorn.run", lambda *a, **k: started.setdefault("ran", True))

    def refuse(engine):
        raise ConfigError("user DB là superuser")
    monkeypatch.setattr(dbmod, "assert_least_privilege", refuse)
    with pytest.raises(ConfigError, match="superuser"):
        main_api.main()
    assert "ran" not in started                                        # không khởi động server


def test_main_skips_the_db_privilege_check_when_withdrawals_disabled(monkeypatch):
    from app import main_api
    from app.core import db as dbmod
    called = []
    monkeypatch.setattr(main_api, "load_settings", lambda: _full())
    monkeypatch.setattr(dbmod, "assert_least_privilege", lambda e: called.append(1))
    monkeypatch.setattr("uvicorn.run", lambda *a, **k: None)
    main_api.main()
    assert called == []


def test_subid_keys_current_first_then_previous_and_validated():
    cur, old1, old2 = "c" * 20, "a" * 20, "b" * 20
    assert Settings(subid_secret=cur).subid_keys() == (cur,)
    assert Settings(subid_secret=cur, subid_secret_previous=f"{old1}, {old2}").subid_keys() == (cur, old1, old2)
    for bad in ({"subid_secret": cur, "subid_secret_previous": "short"},          # khóa cũ quá ngắn
                {"subid_secret": cur, "subid_secret_previous": cur},               # trùng khóa hiện hành
                {"subid_secret": cur, "subid_secret_previous": f"{old1},{old1}"},  # trùng nhau
                {"subid_secret": cur, "subid_secret_previous": ",".join(chr(100 + i) * 20 for i in range(4))},   # > 3
                {"subid_secret": "short", "subid_secret_previous": old1}):
        with pytest.raises(ConfigError):
            Settings(**bad).subid_keys()
    with pytest.raises(ConfigError):
        Settings(subid_secret=cur, subid_secret_previous="short").validate_for_serving()     # khởi động từ chối cấu hình sai
    Settings(mock=True, subid_secret=cur, subid_secret_previous=old1).validate_for_serving()


def test_encode_never_uses_previous_keys():
    from app.core import subid
    s = Settings(subid_secret="c" * 20, subid_secret_previous="a" * 20)
    assert subid.decode(subid.encode("l", 1, 1, s.subid_secret.get_secret_value()), ["x" * 20, "a" * 20]).status == "invalid"


def _full(**kw):
    base = dict(mock=True, subid_secret="s" * 32, jwt_secret="j" * 32, shopee_aff_id="17399999999", ip_salt="i" * 20)
    return Settings(_env_file=None, **{**base, **kw})


def test_full_secrets_pass():
    _full().validate_required_secrets()


@pytest.mark.parametrize("field,value,name", [
    ("subid_secret", "", "SUBID_SECRET"), ("subid_secret", "short", "SUBID_SECRET"),
    ("jwt_secret", "", "JWT_SECRET"), ("jwt_secret", "j" * 31, "JWT_SECRET"),
    ("shopee_aff_id", "  ", "SHOPEE_AFF_ID"), ("ip_salt", "", "IP_SALT"),
])
def test_missing_secret_refuses_to_start_and_names_the_variable(field, value, name):
    with pytest.raises(ConfigError, match=name) as e:
        _full(**{field: value}).validate_required_secrets()
    assert "env-and-secrets.md" in str(e.value) and value.strip() not in str(e.value).replace(name, "") or not value.strip()


def test_bff_and_bank_key_required_only_when_enabled():
    _full().validate_required_secrets()                                   # tắt: không cần
    with pytest.raises(ConfigError, match="BFF_SHARED_SECRET"):
        _full(bff_enabled=True).validate_required_secrets()
    _full(bff_enabled=True, bff_shared_secret="x" * 16).validate_required_secrets()
    with pytest.raises(ConfigError, match="BANK_ENC_KEY"):
        _full(withdrawals_enabled=True).validate_required_secrets()


def test_all_missing_are_reported_at_once():
    with pytest.raises(ConfigError) as e:
        Settings(_env_file=None).validate_required_secrets()
    assert all(n in str(e.value) for n in ("SUBID_SECRET", "JWT_SECRET", "SHOPEE_AFF_ID", "IP_SALT"))


def test_main_api_and_worker_refuse_without_secrets(monkeypatch, capsys):
    from app import main_api, main_worker
    monkeypatch.setattr(main_api, "load_settings", lambda: Settings(_env_file=None))
    monkeypatch.setattr("uvicorn.run", lambda *a, **k: pytest.fail("không được khởi động"))
    with pytest.raises(ConfigError, match="SUBID_SECRET"):
        main_api.main()
    monkeypatch.setattr(main_worker, "load_settings", lambda: Settings(_env_file=None))
    assert main_worker.main(["sync-once"]) == 2
    assert "SUBID_SECRET" in capsys.readouterr().err


def test_api_and_worker_loading_the_same_env_file_agree_on_subid(tmp_path):
    """Makefile không còn khóa cứng: worker đọc cùng .env với API nên giải mã đúng link API đã phát."""
    from app.core import subid
    env = tmp_path / ".env"
    env.write_text("SUBID_SECRET=" + "k" * 32 + "\nJWT_SECRET=" + "j" * 32 + "\nSHOPEE_AFF_ID=17399999999\nIP_SALT=" + "i" * 20 + "\n")
    api, worker = load_settings(env), load_settings(env)
    api.validate_required_secrets(); worker.validate_required_secrets()
    code = subid.encode("l", 7, 9, api.subid_secret.get_secret_value())
    assert subid.decode(code, worker.subid_keys()).status == "ok"


_MAIL = dict(smtp_host="smtp.example.test", smtp_from="no-reply@example.test", web_origin="https://cashback.example")


def test_real_mode_requires_smtp_and_public_https_origin():
    Settings(**_MAIL).validate_for_serving()                                   # đủ: qua
    Settings(mock=True).validate_for_serving()                                 # MOCK=1: không đòi
    for field, name in (("smtp_host", "SMTP_HOST"), ("smtp_from", "SMTP_FROM")):
        for blank in ("", "  "):
            with pytest.raises(ConfigError, match=name):
                Settings(**{**_MAIL, field: blank}).validate_for_serving()
    for bad in ("", "http://cashback.example", "https://localhost", "https://127.0.0.1:3000", "https://[::1]",
                "cashback.example", "ftp://cashback.example", "https://cashback.example/app"):
        with pytest.raises(ConfigError, match="WEB_ORIGIN"):
            Settings(**{**_MAIL, "web_origin": bad}).validate_for_serving()
    Settings(**{**_MAIL, "web_origin": "https://cashback.example/"}).validate_for_serving()


def test_real_mode_never_gets_a_null_mailer():
    from app.integrations.mail import NullMailer, SmtpMailer, build_mailer
    s = Settings(**_MAIL)
    s.validate_for_serving()
    assert isinstance(build_mailer(s), SmtpMailer) and not isinstance(build_mailer(s), NullMailer)
    assert isinstance(build_mailer(Settings(mock=True, **_MAIL)), NullMailer)    # mock thì Null, nhưng chỉ khi MOCK=1
