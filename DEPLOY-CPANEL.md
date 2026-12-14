# Đưa DoTiHome lên hosting cPanel

Hướng dẫn cho shared hosting có cPanel và mục **Setup Node.js App** (CloudLinux). Mất khoảng 30–45 phút cho lần đầu.

## 0. Kiểm tra hosting

Đăng nhập cPanel và xác nhận:

- [ ] Có mục **Setup Node.js App**, chọn được **Node.js 20 hoặc 22** (Next.js 16 cần từ 20.9 trở lên).
- [ ] Có **Terminal** trong cPanel, hoặc được SSH vào hosting.
- [ ] Có **Git Version Control**.
- [ ] Gói hosting có RAM từ **2 GB** trở lên. Bước build cần nhiều RAM; gói 1 GB thường bị dừng giữa chừng.

Thiếu mục nào thì hỏi nhà cung cấp hosting trước khi làm tiếp.

## 1. Chuẩn bị database PostgreSQL

Website dùng **PostgreSQL**. Database MySQL/MariaDB có sẵn trên cPanel **không dùng được**. Chọn một trong hai cách:

**Cách A: Neon (khuyên dùng, miễn phí).**
1. Đăng ký tại neon.tech, tạo project, chọn region **Singapore** cho gần Việt Nam.
2. Bấm **Connect**, chép chuỗi kết nối dạng `postgresql://...@...neon.tech/neondb?sslmode=require`.

**Cách B: PostgreSQL trên cPanel** (chỉ khi cPanel có mục **PostgreSQL Databases**).
1. Tạo database và user, gán user vào database với toàn quyền.
2. Chuỗi kết nối: `postgresql://USER:MATKHAU@localhost:5432/TEN_DATABASE`

## 2. Đưa code lên hosting

1. cPanel → **Git Version Control** → **Create**.
2. **Clone URL:** `https://github.com/hoangdo0203/DoTiHome-web.git`
3. **Repository Path:** `dotihome` (tức là `/home/TEN_TAI_KHOAN/dotihome`). **Không** đặt trong `public_html`.
4. Bấm **Create**.

Nếu repo để Private, cPanel cần quyền đọc repo: thêm SSH key của cPanel vào GitHub (Settings → Deploy keys) và dùng Clone URL dạng `git@github.com:hoangdo0203/DoTiHome-web.git`.

## 3. Tạo file cấu hình `.env.local`

cPanel → **File Manager** → mở thư mục `dotihome` → **+ File**, đặt tên `.env.local` (bật **Show Hidden Files** trong Settings để thấy file này). Nội dung:

```env
DATABASE_URL=chuỗi kết nối ở bước 1
AUTH_SECRET=chuỗi ngẫu nhiên dài ít nhất 32 ký tự
ADMIN_EMAIL=email đăng nhập trang quản trị
ADMIN_PASSWORD=mật khẩu admin, ít nhất 12 ký tự
NEXT_PUBLIC_SITE_URL=https://tenmien-cua-ban.vn
UPLOAD_DIR=/home/TEN_TAI_KHOAN/dotihome-uploads
```

- `UPLOAD_DIR` là nơi lưu ảnh admin tải lên. Để ngoài thư mục code thì cập nhật code không làm mất ảnh.
- File này chứa mật khẩu, **không** đưa lên GitHub.

## 4. Tạo ứng dụng Node.js

cPanel → **Setup Node.js App** → **Create Application**:

| Mục | Giá trị |
|---|---|
| Node.js version | 22 (hoặc 20) |
| Application mode | Production |
| Application root | `dotihome` |
| Application URL | tên miền của bạn |
| Application startup file | `server.js` |

Bấm **Create**. Ở đầu trang hiện một dòng lệnh dạng:

```bash
source /home/TEN_TAI_KHOAN/nodevenv/dotihome/22/bin/activate && cd /home/TEN_TAI_KHOAN/dotihome
```

Chép dòng này.

## 5. Cài đặt, build và tạo database

Mở cPanel → **Terminal**, dán dòng lệnh vừa chép rồi chạy lần lượt:

```bash
npm install --include=dev
npm run build
npm run db:setup
```

- `npm install` mất vài phút. Dùng `npm install`, không dùng `npm ci`, vì CloudLinux quản lý `node_modules` bằng liên kết riêng.
- `npm run build` kết thúc với danh sách các trang là thành công.
- `npm run db:setup` tạo bảng, nạp dữ liệu mẫu và tạo tài khoản admin. Thấy `✓ Migration xong` là đạt.

Quay lại **Setup Node.js App** → bấm **Restart** ở ứng dụng `dotihome`.

## 6. Tên miền và HTTPS

1. Tên miền phải trỏ về hosting: bản ghi A hoặc nameserver theo hướng dẫn của nhà cung cấp.
2. cPanel → **SSL/TLS Status** → chọn tên miền → **Run AutoSSL** để có HTTPS miễn phí.
3. Mở `https://tenmien-cua-ban.vn`, rồi `https://tenmien-cua-ban.vn/admin` để đăng nhập quản trị.

## Cập nhật website về sau

Khi code mới đã được push lên GitHub:

1. cPanel → **Git Version Control** → **Manage** → **Pull or Deploy** → **Update from Remote**.
2. Terminal (dán lại dòng `source ... && cd ...`):
   ```bash
   npm install --include=dev
   npm run build
   npm run db:setup
   ```
3. **Setup Node.js App** → **Restart**.

`db:setup` chỉ chạy migration mới. Dữ liệu đơn hàng và sản phẩm đang có được giữ nguyên.

## Gặp lỗi

| Hiện tượng | Cách xử lý |
|---|---|
| `npm run build` dừng với `Killed` hoặc `JavaScript heap out of memory` | Hosting thiếu RAM. Nhờ nhà cung cấp nâng giới hạn tạm thời, hoặc chuyển sang VPS. |
| Trang báo 503 hoặc "Incomplete response" | Xem file `stderr.log` trong thư mục `dotihome`. Thường do thiếu `npm run build` hoặc sai `DATABASE_URL`. |
| Báo `Unsupported engine` hoặc lỗi cú pháp lạ | Chọn Node.js 20 hoặc 22 trong Setup Node.js App. |
| Đăng nhập admin báo sai mật khẩu | Tài khoản admin được tạo lúc chạy `db:setup`. Kiểm tra `ADMIN_EMAIL`/`ADMIN_PASSWORD` trong `.env.local` rồi chạy lại `npm run db:setup`. |
| Sửa `.env.local` mà không thấy thay đổi | Bấm **Restart**. Riêng `NEXT_PUBLIC_SITE_URL` cần chạy lại `npm run build`. |
