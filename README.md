# My App - Backend OAuth Authentication

Ứng dụng React với đăng nhập Google OAuth thông qua Spring Boot backend.

## Yêu cầu

- **Backend**: Spring Boot với OAuth2 configuration
- **Frontend**: React với Tailwind CSS
- **Database**: MySQL/PostgreSQL cho lưu trữ user

## Cài đặt Frontend

1. Cài đặt dependencies:
```bash
npm install
```

2. Chạy ứng dụng:
```bash
npm start
```

## Cài đặt Backend

Xem hướng dẫn chi tiết trong file `BACKEND_SETUP.md`

## Tính năng

- ✅ Đăng nhập bằng Google OAuth (qua backend)
- ✅ Đăng nhập Demo (test nhanh)
- ✅ Bảo vệ routes với authentication
- ✅ Lưu trữ thông tin user trong localStorage
- ✅ Chuyển hướng tự động sau đăng nhập
- ✅ Giao diện đẹp với Tailwind CSS

## Flow đăng nhập

### Google OAuth:
1. User click "Đăng nhập bằng Google"
2. Redirect đến backend: `http://localhost:8080/oauth2/authorization/google`
3. Backend xử lý OAuth với Google
4. Backend redirect về frontend: `http://localhost:3000/summarize?token=...`
5. Frontend xử lý token và chuyển hướng đến trang chính

### Demo Login:
1. User click "Đăng nhập Demo"
2. Frontend gọi API: `POST http://localhost:8080/auth/demo`
3. Backend trả về token và thông tin user
4. Frontend lưu token và chuyển hướng đến trang chính

## Cấu trúc dự án

```
src/
├── components/
│   ├── Login.jsx           # Trang đăng nhập
│   ├── AuthCallback.jsx     # Xử lý callback từ backend
│   ├── AppContent.jsx       # Nội dung chính sau đăng nhập
│   └── ...
├── context/
│   └── AuthContext.jsx      # Quản lý authentication state
└── pages/
    └── DocumentManagement.jsx
```

## Lưu ý quan trọng

- **Backend phải chạy trước**: `http://localhost:8080`
- **CORS phải được cấu hình** trong backend
- **Google OAuth credentials** phải được cấu hình trong backend
- Kiểm tra console để debug nếu gặp lỗi
