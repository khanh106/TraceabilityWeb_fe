# Tài liệu giải thích chi tiết cấu trúc và chức năng các file mã nguồn (TraceabilityWeb)

Hệ thống **TraceabilityWeb** là ứng dụng giao diện người dùng (Frontend) được phát triển bằng **React.JS (Vite)** kết hợp với thư viện giao diện **Material-UI (MUI)**. Ứng dụng cung cấp các cổng thao tác nghiệp vụ riêng biệt cho từng đối tượng (Nông dân, Hợp tác xã, Doanh nghiệp, Người quản trị) và trang truy xuất nguồn gốc công cộng tích hợp quét mã QR, đối chứng Blockchain và trợ lý AI thông minh.

Dưới đây là sơ đồ thư mục chính và giải thích chi tiết chức năng của từng file code trong dự án.

---

## 📂 Sơ đồ cấu trúc thư mục dự án

```text
TraceabilityWeb/
│
├── .env
├── .env.development
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
├── vite.config.js
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── App.css
    │
    ├── assets/ (Chứa logo, hình nền...)
    │
    ├── services/
    │   └── api.js
    │
    └── pages/
        ├── ChatWidget.jsx
        ├── CooperativeDashboard.jsx
        ├── Dashboard.jsx
        ├── EnterpriseDashboard.jsx
        ├── FarmerDashboard.jsx
        ├── FarmManagement.jsx
        ├── FruitManagement.jsx
        ├── Landing.jsx
        ├── Login.jsx
        ├── Register.jsx
        ├── Trace.jsx
        └── UserManagement.jsx
```

---

## 🛠️ 1. Các file cấu hình hệ thống ở thư mục gốc

*   **[vite.config.js](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/vite.config.js)**:
    *   **Chức năng**: Cấu hình công cụ bundler Vite cho ứng dụng React, thiết lập plugin `@vitejs/plugin-react` để hỗ trợ biên dịch mã JSX và tối ưu hóa thời gian tải ứng dụng trong quá trình phát triển.
*   **[package.json](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/package.json)**:
    *   **Chức năng**: Quản lý thông tin dự án, cấu hình tập lệnh chạy (`dev`, `build`, `lint`, `preview`) và danh sách các thư viện phụ thuộc:
        *   `react`, `react-dom` (React v19).
        *   `react-router-dom` (Điều hướng trang SPA).
        *   `@mui/material` & `@mui/icons-material` (Thư viện UI components của Google).
        *   `axios` (Gửi yêu cầu HTTP đến Backend API).
        *   `ethers` (Kết nối ví Web3 MetaMask để tương tác với Smart Contract).
        *   `html5-qrcode` (Thư viện xử lý quét mã QR bằng Camera).
        *   `oxlint` (Linter kiểm tra lỗi cú pháp siêu nhanh).
*   **[package-lock.json](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/package-lock.json)**:
    *   **Chức năng**: Khóa cứng phiên bản cài đặt của mọi dependency và sub-dependency để đảm bảo tính nhất quán của code khi build ứng dụng trên các máy tính khác nhau.
*   **[.env](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/.env)**:
    *   **Chức năng**: Định nghĩa các biến môi trường cho môi trường Production. Lưu trữ liên kết URL ngrok hoặc URL API chính của Backend (`VITE_API_URL`).
*   **[.env.development](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/.env.development)**:
    *   **Chức năng**: Định nghĩa biến môi trường cho quá trình lập trình cục bộ (thường trỏ đến `http://localhost:5054`).
*   **[vercel.json](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/vercel.json)**:
    *   **Chức năng**: File cấu hình triển khai (deployment) ứng dụng trên nền tảng Vercel. Thiết lập lệnh `rewrites` chuyển hướng mọi đường dẫn ảo về `/index.html` để hỗ trợ cơ chế định tuyến Single Page Application (SPA).
*   **[index.html](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/index.html)**:
    *   **Chức năng**: Trang HTML tĩnh duy nhất của ứng dụng. Chứa thẻ `<div id="root"></div>` làm nơi để React mount toàn bộ ứng dụng và nhúng font chữ tùy biến ("Inter", "Outfit") từ Google Fonts.
*   **[.gitignore](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/.gitignore)**:
    *   **Chức năng**: Chỉ định các file/thư mục không được đẩy lên Git repository (như `node_modules/`, bản build `dist/`, các file cấu hình môi trường `.env.local`...).
*   **[.oxlintrc.json](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/.oxlintrc.json)**:
    *   **Chức năng**: Chứa các thiết lập và luật kiểm tra code dành riêng cho công cụ kiểm soát mã nguồn Oxlint.

---

## 🎨 2. Các file phong cách CSS và Điểm khởi chạy

*   **[main.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/main.jsx)**:
    *   **Chức năng**: Điểm khởi chạy của mã nguồn React. Import CSS toàn cục và tiến hành mount Component chính `<App />` vào phần tử DOM `#root` ở file HTML tĩnh.
*   **[App.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/App.jsx)**:
    *   **Chức năng**: Định nghĩa cấu trúc định tuyến (routing) của toàn bộ ứng dụng thông qua `react-router-dom`. Thiết lập các đường dẫn trang tương ứng với các Component chức năng (Landing, Login, Register, Portal quản trị, Trace...).
*   **[index.css](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/index.css)**:
    *   **Chức năng**: Định nghĩa CSS toàn cục của ứng dụng, thiết lập phong cách nền tối sang trọng, cấu hình font chữ mặc định và tùy biến thanh cuộn (scrollbar) mượt mà cho trình duyệt.
*   **[App.css](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/App.css)**:
    *   **Chức năng**: Định nghĩa các lớp phong cách CSS cụ thể phục vụ riêng cho các hiệu ứng chuyển động, căn chỉnh layout nâng cao của ứng dụng React.

---

## 🔗 3. Lớp Dịch vụ kết nối API

*   **[api.js](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/services/api.js)**:
    *   **Chức năng**: Tạo và cấu hình Instance Axios dùng chung để giao tiếp với backend:
        *   Tự động đọc địa chỉ Backend API từ biến môi trường `import.meta.env.VITE_API_URL`.
        *   Sử dụng **Request Interceptor** để tự động đính kèm mã JWT Token từ `localStorage` vào HTTP Header (`Authorization: Bearer <token>`) đối với các API yêu cầu quyền.
        *   Sử dụng **Response Interceptor** để bắt mã lỗi `401 Unauthorized` từ API trả về, tự động dọn sạch bộ nhớ cục bộ (`localStorage`) và chuyển hướng người dùng về trang đăng nhập nếu Token bị hết hạn hoặc không hợp lệ.

---

## 🖥️ 4. Thư mục Pages (Các trang chức năng chính)

*   **[Landing.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/Landing.jsx)**:
    *   **Chức năng**: Trang chủ công cộng của nền tảng FruitChain. Thiết kế sang trọng với banner giới thiệu, tích hợp ô tìm kiếm nhanh mã lô hàng. Trang bị tính năng quét mã QR độc đáo sử dụng thư viện `html5-qrcode` cho phép người dùng:
        *   Bật camera/webcam quét mã trực tiếp.
        *   Hoặc tải lên hình ảnh mã QR có sẵn trên thiết bị để hệ thống tự động bóc tách ID lô hàng và chuyển hướng đến trang thông tin.
*   **[Login.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/Login.jsx)**:
    *   **Chức năng**: Giao diện đăng nhập hệ thống. Nhập Email, mật khẩu và gửi yêu cầu xác thực về API `/api/auth/login`. Lưu trữ token JWT cùng thông tin cá nhân người dùng vào `localStorage` trước khi chuyển hướng vào Dashboard.
*   **[Register.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/Register.jsx)**:
    *   **Chức năng**: Giao diện đăng ký tài khoản mới. Cho phép chọn vai trò đăng ký (Nông dân, Hợp tác xã, Doanh nghiệp). Đặc biệt nếu chọn vai trò Nông dân, giao diện sẽ kích hoạt ô lựa chọn danh sách Hợp tác xã (được tải động từ backend) bắt buộc nông dân phải liên kết để kiểm định.
*   **[Dashboard.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/Dashboard.jsx)**:
    *   **Chức năng**: Cổng chuyển tiếp trung tâm (Portal). Xác thực người dùng và hiển thị giao diện tùy biến cùng danh sách tính năng tương ứng theo đúng phân quyền (Admin, Farmer, Cooperative, Enterprise). Đối với Doanh nghiệp (`Enterprise`), trang này còn tích hợp tính năng kết nối ví MetaMask thông qua `window.ethereum` để chuẩn bị ký giao dịch lên chuỗi khối.
*   **[FruitManagement.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/FruitManagement.jsx)**:
    *   **Chức năng**: Giao diện quản trị danh mục hoa quả sạch dành cho `Admin`. Hỗ trợ xem danh sách, tạo mới, chỉnh sửa và xóa danh mục trái cây.
*   **[FarmManagement.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/FarmManagement.jsx)**:
    *   **Chức năng**: Giao diện quản lý danh sách trang trại của hệ thống dành cho `Admin`. Cho phép thiết lập thông tin liên kết nông trại với nông dân sở hữu.
*   **[UserManagement.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/UserManagement.jsx)**:
    *   **Chức năng**: Phân hệ quản lý tài khoản người dùng dành cho `Admin`. Hiển thị danh sách tất cả các tài khoản đang chờ phê duyệt hoặc đã hoạt động, hỗ trợ tạo mới trực tiếp và nút Phê duyệt duyệt nhanh (`Approve`) tài khoản đăng ký tự do để kích hoạt quyền đăng nhập của họ.
*   **[FarmerDashboard.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/FarmerDashboard.jsx)**:
    *   **Chức năng**: Phân hệ của Nông dân. Giúp nông dân khai báo tạo mới lô nông sản sạch (`Batch`), theo dõi trạng thái lô hàng (Đang chờ, Đã duyệt, Bị từ chối) và gửi thông tin nhật ký canh tác (`CultivationLog`) ghi lại chi tiết hoạt động nông nghiệp hàng ngày.
*   **[CooperativeDashboard.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/CooperativeDashboard.jsx)**:
    *   **Chức năng**: Phân hệ của Hợp tác xã kiểm định. Hiển thị danh sách các lô hàng đang chờ kiểm định của các nông dân thuộc phạm vi quản lý. Hợp tác xã tạo phiếu kiểm định (`Inspection`), nhập thông tin đánh giá chất lượng (VietGAP, an toàn thực phẩm...) và đưa ra quyết định duyệt (`Approved`) hoặc bác bỏ (`Rejected`).
*   **[EnterpriseDashboard.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/EnterpriseDashboard.jsx)**:
    *   **Chức năng**: Phân hệ của Doanh nghiệp thu mua, chịu trách nhiệm chính về blockchain và tem nhãn.
        *   Giúp xem danh sách các lô hàng được bàn giao cho doanh nghiệp mình.
        *   Tích hợp thư viện `ethers.js` kết nối ví MetaMask ký và xuất bản trực tiếp mã hash của lô hàng lên Smart Contract của mạng lưới Sepolia Testnet. Sau khi giao dịch blockchain thành công, tự động gọi API lưu thông tin đối ứng về Database backend.
        *   Cho phép bấm nút sinh mã QR truy xuất và in tem QR cho lô hàng đã được duyệt chất lượng.
*   **[Trace.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/Trace.jsx)**:
    *   **Chức năng**: Trang hiển thị thông tin truy xuất nguồn gốc công khai cho người tiêu dùng.
        *   Tải song song toàn bộ dữ liệu lô hàng, nhật ký canh tác của nông dân dưới dạng dòng thời gian (Timeline) trực quan, phiếu kiểm định an toàn của hợp tác xã, ảnh mã QR đính kèm.
        *   Gọi API backend đối chứng tính toàn vẹn dữ liệu từ Smart Contract Blockchain và hiển thị huy hiệu xác thực màu xanh nổi bật ("Dữ liệu nguồn gốc hoàn toàn chính xác") hoặc cảnh báo nếu phát hiện chênh lệch dữ liệu cục bộ với chuỗi khối.
        *   Nhúng Component chat trợ lý ảo `<ChatWidget />` ở góc màn hình.
*   **[ChatWidget.jsx](file:///C:/code/doAn%201/TraceabilityBackend/TraceabilityWeb/src/pages/ChatWidget.jsx)**:
    *   **Chức năng**: Hộp thoại trò chuyện (Chat box) hỗ trợ khách hàng bằng trí tuệ nhân tạo. Gửi câu hỏi và mã lô hàng hiện tại lên endpoint `/api/ai/ask` để nhận câu trả lời chính xác được giải đáp tức thì từ AI. Hộp thoại có nút thu nhỏ/mở rộng dưới dạng bong bóng nổi tinh tế ở góc màn hình.
