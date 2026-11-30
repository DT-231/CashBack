
# BỐI CẢNH LƯỢT VÁ (áp cho mọi lô pa*)
Đây là lượt vá theo `docs/design/AUDIT-FINAL-v3.md`. Đọc `docs/design/briefs/patch-audit-final.md` (yêu cầu gốc của PO, 21 mục), `docs/design/DECISIONS.md` Q-54…Q-59 (đã chốt), `docs/design/tokens.md`, `docs/design/HANDOFF.md`. Lô này chỉ làm các mục được nêu bên dưới.
- Claude chỉ giao việc và nghiệm thu; MỌI thao tác Figma do bạn làm. Không sửa repo (docs do Claude cập nhật). Không đọc `.env`.
- Đã có sẵn: `Header` Device=Tablet (Member `187:13128`, Guest `187:13152`), H-03/H-04/H-17 đã dùng. Không làm lại.
- Chụp ảnh SAU KHI SỬA (không dùng ảnh cũ) cho MỌI frame đã đụng; xem ảnh thật, thấy lỗi thì sửa tiếp (chữ ngắt sai, tràn, lệch cột, tương phản). Ghi node-id từng ảnh vào báo cáo.
- Làm nhiều frame giống nhau (1440/1024, mobile/desktop) bằng cách sửa COMPONENT gốc hoặc script lặp, không vẽ tay từng frame. Frame bản sao ở trang 11 (Prototype) sẽ do lô pa4 dựng lại, đừng sửa.
- Báo cáo cuối: bảng theo SỐ MỤC của brief gốc (đã làm / chưa làm + lý do), node-id, ảnh đã chụp, điểm không chắc. In `LÔ_XONG_100%` chỉ khi xong thật.

# KẾT NỐI FIGMA — DÙNG FIGWRIGHT (bắt buộc, thay Figma MCP chính thức)
Figma MCP chính thức (`figma`) đã chạm giới hạn gói Education → KHÔNG dùng nó cho đọc/ghi/chụp. Dùng MCP **`figwright`** (plugin cục bộ, không giới hạn lượt): tool `ping`, `list_files`, `get_pages`, `navigate_to_page`, `get_node`, `search_nodes`, `scan_text_nodes`, `set_text`, `set_fills`, `set_instance_properties`, `set_auto_layout`, `set_layout_props`, `batch` (nhiều ghi cùng lúc, hoàn tác nguyên khối), `create_*`, `clone_node`, `get_screenshot` (xuất PNG), … Nạp skill figwright `figma-build` nếu có.
- TRƯỚC khi ghi bất cứ thứ gì: `ping` + `list_files`. File phải đúng là `CashBack – Product Design v3` (18 trang `00 - Cover … 15 - Proposals`, `16 - Design System v4`, `99 - Scratch`). Nếu file khác (đặc biệt file v2 `F9j60hceMWa7Hyn0K48TEO`) hoặc plugin không Connected → DỪNG, báo, KHÔNG sửa, KHÔNG in `LÔ_XONG_100%`.
- Gọi `navigate_to_page` đúng trang trước khi ghi; sau mỗi nhóm ghi, kiểm lại bằng `get_node`/`get_screenshot`.
- Vẫn theo quy tắc figma-use: nạp font trước khi ghi chữ (set_text tự nạp), Auto Layout, resize trước FILL/HUG, không xóa node bên trong instance (sửa ở component gốc hoặc instance property).
- Không mở/đổi sang file Figma khác khi đang chạy. Không dùng `figma` MCP chính thức.
