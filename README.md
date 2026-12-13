# Tử Vi Đẩu Số AI

Ứng dụng web lập lá số Tử Vi Đẩu Số truyền thống (12 cung) kết hợp **Cloudflare Workers AI (`@cf/qwen/qwen3.8-27b`)** để luận giải cuộc đời, phân tích từng mốc Đại vận (10 năm), vận hạn năm xem và hỏi đáp trực tiếp.

## Tính năng chính
- **An sao chuẩn 100% theo `doanguyen/lasotuvi`**: thuật toán đổi lịch Âm–Dương Hồ Ngọc Đức, an đủ 110 sao, đặc tính Miếu/Vượng/Đắc/Bình/Hãm, Tuần/Triệt, Vòng Tràng sinh, Đại hạn, Tiểu hạn (được kiểm chứng đối chiếu trực tiếp với bản Python gốc qua `npm run test:parity`).
- **Lá số 12 cung cổ điển**: giao diện giấy dó – mực tàu tối giản, trực quan, bấm trực tiếp vào bất kỳ cung nào hoặc mốc Đại vận nào để hỏi sâu AI.
- **Luận giải & Hỏi đáp cùng Qwen 3.8 27B**: streaming thời gian thực trên Cloudflare Workers AI, đọc toàn bộ dữ liệu lá số để phân tích tổng quan, 4 trụ cột cuộc đời, từng mốc thời gian và trả lời câu hỏi tự do.

## Chạy phát triển & Deploy

```bash
npm install
npm run test:parity   # Đối chiếu kết quả với Python lasotuvi gốc
npm run typecheck     # Kiểm tra kiểu TypeScript
npm run dev           # Chạy local với Wrangler Pages Dev
npm run deploy        # Deploy lên Cloudflare Pages (*.pages.dev)
```

## Ghi nhận
Thuật toán an sao trong `src/tuvi/` được chuyển thể từ mã nguồn mở [doanguyen/lasotuvi](https://github.com/doanguyen/lasotuvi) (MIT License).
