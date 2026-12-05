# Website ôn từ vựng tiếng Trung

Bộ mã nguồn tĩnh cho website ôn từ vựng. Website có bốn chế độ luyện tập:

- Trắc nghiệm
- Điền chữ Hán vào chỗ trống
- Gõ chữ Hán theo nghĩa tiếng Việt
- Flashcard tự chấm

## Các tệp

- `index.html` là giao diện và kiểu hiển thị.
- `app.js` xử lý câu hỏi, tiến độ và thao tác luyện tập.
- `data.js` chứa danh sách từ vựng.

## Chạy trên máy

Tải ba tệp trên về cùng một thư mục, sau đó mở `index.html` bằng trình duyệt.

## Đưa lên GitHub Pages

Tạo repository mới trên GitHub, tải ba tệp này lên thư mục gốc và chọn **Settings → Pages**. Trong phần **Build and deployment**, chọn **Deploy from a branch**, nhánh `main` và thư mục `/ (root)`, rồi lưu. GitHub sẽ hiển thị đường link sau khi xuất bản.

Tiến độ ôn tập được lưu trong bộ nhớ trình duyệt (`localStorage`) trên thiết bị đang dùng.
