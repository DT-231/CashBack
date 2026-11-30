/** Mã lỗi API/BFF → câu tiếng Việt cho người dùng (docs/qa/error-messages.md sinh từ bảng này). Không bao giờ hiện mã thô, 422 hay thông báo tiếng Anh của pydantic. */
export const ERROR_MESSAGES: Record<string, string> = {
  network: "Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.",
  validation_error: "Thông tin chưa hợp lệ. Hãy kiểm tra lại các ô đã nhập rồi thử lại.",
  bad_request: "Yêu cầu chưa hợp lệ. Hãy tải lại trang rồi thử lại.",
  unauthorized: "Bạn chưa đăng nhập hoặc phiên đã hết hạn. Hãy đăng nhập lại.",
  session_expired: "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.",
  invalid_refresh: "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.",
  forbidden: "Bạn không có quyền thực hiện thao tác này.",
  csrf: "Yêu cầu bị từ chối vì phiên không an toàn. Hãy tải lại trang rồi thử lại.",
  not_found: "Không tìm thấy nội dung bạn cần.",
  method_not_allowed: "Thao tác này không được hỗ trợ.",
  conflict: "Thao tác bị trùng với một thay đổi khác. Hãy tải lại trang rồi thử lại.",
  rate_limited: "Bạn thao tác quá nhanh. Hãy đợi một lát rồi thử lại.",
  email_taken: "Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.",
  invalid_credentials: "Email hoặc mật khẩu không đúng. Hãy kiểm tra lại hoặc đặt lại mật khẩu.",
  account_locked: "Tài khoản đã bị khóa. Hãy liên hệ hỗ trợ để được giúp.",
  email_unverified: "Email chưa được xác minh. Hãy mở email xác minh hoặc gửi lại email.",
  invalid_token: "Liên kết không hợp lệ, đã dùng hoặc đã hết hạn. Hãy yêu cầu liên kết mới.",
  wrong_password: "Mật khẩu hiện tại không đúng. Hãy nhập lại.",
  password_unchanged: "Mật khẩu mới phải khác mật khẩu hiện tại.",
  mfa_required: "Cần xác minh hai lớp (TOTP) để tiếp tục.",
  mfa_invalid: "Mã không đúng hoặc đã dùng. Hãy nhập mã mới từ ứng dụng xác thực.",
  mfa_state: "Trạng thái xác minh hai lớp không cho phép thao tác này. Hãy tải lại trang.",
  link_not_found: "Không tìm thấy link này.",
  link_code_unavailable: "Chưa tạo được mã link. Hãy thử lại sau ít phút.",
  invalid_input: "Link chưa hợp lệ. Hãy dán link sản phẩm từ shopee.vn.",
  order_not_found: "Không tìm thấy đơn hàng này.",
  not_an_orphan: "Đơn này đã được gán, hãy tải lại danh sách.",
  invalid_assignee: "Không gán được đơn cho người dùng này. Hãy chọn người dùng khác.",
  user_not_found: "Không tìm thấy người dùng này.",
  invalid_status: "Trạng thái được chọn không hợp lệ.",
  invalid_target: "Không được đổi trạng thái tài khoản này.",
  withdrawals_disabled: "Tính năng rút tiền chưa mở. Hãy quay lại sau.",
  invalid_bank_account: "Tài khoản ngân hàng không hợp lệ. Hãy kiểm tra mã ngân hàng, số tài khoản và tên chủ tài khoản.",
  bank_account_cooling_down: "Tài khoản này chưa dùng được để rút. Hãy chờ hết thời gian an toàn hoặc chọn tài khoản khác.",
  bank_account_not_found: "Không tìm thấy tài khoản ngân hàng này.",
  bank_account_in_use: "Tài khoản đang gắn với một yêu cầu rút chưa xong. Hãy đợi yêu cầu hoàn tất.",
  too_many_bank_accounts: "Bạn đã đạt số tài khoản ngân hàng tối đa. Hãy dùng một tài khoản đã có.",
  below_minimum: "Số tiền thấp hơn mức rút tối thiểu. Hãy nhập số tiền lớn hơn.",
  insufficient_funds: "Số dư có thể rút không đủ. Hãy nhập số tiền nhỏ hơn.",
  withdrawal_open_exists: "Bạn đang có một yêu cầu rút chưa xử lý xong. Hãy đợi yêu cầu đó hoàn tất.",
  idempotency_conflict: "Yêu cầu này đã được gửi với nội dung khác. Hãy tải lại trang rồi thử lại.",
  idempotency_key_required: "Yêu cầu chưa hợp lệ. Hãy tải lại trang rồi thử lại.",
  withdrawal_not_found: "Không tìm thấy yêu cầu rút này.",
  invalid_transition: "Yêu cầu rút này không còn ở trạng thái cho phép thao tác. Hãy tải lại danh sách.",
  duplicate_provider_ref: "Mã giao dịch này đã được dùng cho một yêu cầu khác.",
  flag_closed: "Cờ này đã được xử lý. Hãy tải lại danh sách.",
  flag_not_found: "Không tìm thấy cờ gian lận này.",
  invalid_cookie: "Cookie không hợp lệ. Hãy dán lại đúng dạng a=b; c=d (tối đa 8KB).",
  invalid_setting: "Giá trị cấu hình chưa hợp lệ.",
  ledger_error: "Hệ thống đang gặp sự cố khi ghi sổ. Hãy thử lại sau ít phút.",
  auth_unavailable: "Hệ thống đang bảo trì. Hãy thử lại sau ít phút.",
};

const SERVER = "Hệ thống đang gặp sự cố. Hãy thử lại sau ít phút.";
const VI = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const EN_RAW = /\b(value|field|string|input|should|must|required|valid|error|invalid|missing|unexpected)\b|^\w+(\.\w+)*: /i;

/** Câu hiển thị cho một lỗi API. `raw` là message backend: chỉ dùng khi là tiếng Việt thật. */
export function friendlyMessage(status: number, code: string, raw?: string): string {
  if (status >= 500 && code !== "withdrawals_disabled" && code !== "auth_unavailable" && code !== "link_code_unavailable") return SERVER; // 500 của backend ("lỗi không xác định") không phải câu cho người dùng
  if (ERROR_MESSAGES[code] && code !== "invalid_input" && code !== "below_minimum") return ERROR_MESSAGES[code];
  if (raw && VI.test(raw) && !EN_RAW.test(raw)) return raw; // invalid_input/below_minimum và các lỗi nghiệp vụ có sẵn câu tiếng Việt cụ thể
  if (ERROR_MESSAGES[code]) return ERROR_MESSAGES[code];
  if (status === 429) return ERROR_MESSAGES.rate_limited;
  if (status >= 500) return SERVER;
  if (status === 401) return ERROR_MESSAGES.unauthorized;
  if (status === 403) return ERROR_MESSAGES.forbidden;
  if (status === 404) return ERROR_MESSAGES.not_found;
  if (status === 409) return ERROR_MESSAGES.conflict;
  if (status === 400 || status === 422) return ERROR_MESSAGES.validation_error;
  return "Có lỗi xảy ra. Vui lòng thử lại.";
}
