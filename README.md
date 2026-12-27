# Cổng Ôn Thi Cuối Kì Khối 10 — Trường THPT Cái Bè

Website ôn thi cuối kì trực tuyến dành cho học sinh **Khối 10 — Trường THPT Cái Bè**:
- Không cần đăng nhập, lưu tiến độ và lịch sử ngay trên trình duyệt (`localStorage`).
- Nạp đề thi tự động từ các file Word (`.docx`) trong thư mục `dethi/`.
- Hỗ trợ đầy đủ 4 phần theo cấu trúc **GDPT 2018**: Trắc nghiệm nhiều lựa chọn, Trắc nghiệm Đúng – Sai, Trả lời ngắn / Công thức, và Tự luận.
- 2 chế độ: **Ôn tập tự do** (chấm & giải thích ngay) và **Thi thử tính giờ** (trộn câu/đáp án, tự lưu bài dở, chấm thang 10 chuẩn GDPT 2018).

## Chạy ở máy cá nhân

```bash
npm install
npm run dev
```

## Thêm môn học / đề thi mới

1. Tạo thư mục con trong `dethi/` theo mã môn (ví dụ `dethi/toan/`, `dethi/vatli/`, `dethi/lichsu/`).
2. Chép file đề Word `.docx` vào thư mục đó (có thể kèm file `<ten-file>.answers.json` nếu file Word chưa đánh dấu sẵn đáp án).
3. Chạy `npm run sync-exams` (hoặc `npm run dev` / `npm run build`) để tự động cập nhật dữ liệu.
