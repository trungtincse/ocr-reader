# ocr-reader

Web app nhỏ để OCR ảnh ra text, chạy hoàn toàn trên trình duyệt bằng [Tesseract.js](https://github.com/naptha/tesseract.js) (ảnh không gửi lên server).

## Tính năng

- Dán ảnh bằng **Ctrl+V** ở bất kỳ đâu trên trang (ví dụ sau khi chụp màn hình)
- Kéo thả hoặc chọn file ảnh
- Chọn ngôn ngữ: Tiếng Việt + English (mặc định), Việt, English, Nhật, Trung, Hàn
- Hiển thị tiến độ, độ tin cậy, nút Copy kết quả

## Chạy

Cần serve qua HTTP (không mở trực tiếp `file://`):

```bash
python3 -m http.server 8000
# hoặc: npx serve .
```

Mở http://localhost:8000. Lần đầu dùng một ngôn ngữ, trình duyệt sẽ tải mô hình (vài MB) từ CDN, các lần sau dùng cache.
