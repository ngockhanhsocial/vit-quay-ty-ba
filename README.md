# Vịt Quay Tỳ Bà – Ứng dụng bán hàng

Ứng dụng web bán hàng cho thương hiệu **Vịt Quay Tỳ Bà – Xuân Lãng, Phú Thọ**.

## Tính năng chính

### Trang khách (index.html)
- Landing page đẹp, lấy cảm hứng từ biển hiệu & hình ảnh vịt quay thật
- Thực đơn động (không có dữ liệu mẫu) – admin tự thêm
- Phân loại theo nhóm món do admin tạo
- Giỏ hàng + đặt hàng
- Liên hệ nhanh: Zalo, Telegram, Messenger, Gọi điện
- Real-time: khi admin thêm/sửa món, trang khách cập nhật (cùng trình duyệt / tab khác)

### Trang Admin (admin.html)
- **Bảo mật**: đăng nhập mật khẩu (mặc định `tyba2024` – **đổi ngay**)
- Quản lý đơn hàng realtime (polling 4s + storage event)
- Cập nhật trạng thái đơn: Mới → Đang xử lý → Hoàn thành / Hủy
- Báo đơn nhanh qua **Zalo / Telegram / Messenger** (copy nội dung + mở chat)
- CRUD món ăn: tên, giá, mô tả, ghi chú, hình ảnh (upload base64), nhóm, ẩn/hiện
- Tạo / sửa / xóa **nhóm món** (phân loại tự do)
- Cài đặt: địa chỉ, SĐT, Zalo, Telegram, Facebook

## Cách chạy

1. Mở thư mục `vit-quay-ty-ba`
2. Mở file `index.html` bằng trình duyệt (hoặc host bằng bất kỳ static server nào)
3. Vào `admin.html` → đăng nhập → thêm nhóm + món + nhập giá thật → mở bán

### Host nhanh (khuyến nghị)

```bash
# Python
cd vit-quay-ty-ba
python -m http.server 8080

# hoặc Node
npx serve .
```

Sau đó truy cập `http://localhost:8080`

## Lưu ý quan trọng

- **Không có dữ liệu giả**: thực đơn & đơn hàng trống cho đến khi admin nhập thật.
- Dữ liệu lưu trong **localStorage** của trình duyệt.
  - Cùng máy / cùng trình duyệt: đơn hàng realtime giữa tab khách & tab admin.
  - Muốn dùng nhiều máy (khách + quán khác thiết bị): cần backend (Firebase / Supabase / Node) – hiện tại là phiên bản frontend thuần.
- Hình ảnh món: upload trực tiếp, lưu dạng base64 (nên nén ảnh < 1.5MB).
- Tích hợp nhắn tin: mở Zalo/Telegram/Messenger + copy nội dung đơn (không cần API key). Có thể mở rộng webhook Telegram sau.

## Bảo mật

1. Đăng nhập admin → **Cài đặt → Đổi mật khẩu** ngay.
2. Không chia sẻ link admin công khai nếu không cần.
3. Khi triển khai production: nên thêm HTTPS + backend auth mạnh hơn.

## Cấu trúc thư mục

```
vit-quay-ty-ba/
├── index.html          # Trang khách + landing
├── admin.html          # Trang quản trị
├── css/style.css
├── js/
│   ├── store.js        # Lưu trữ shared (localStorage)
│   ├── customer.js
│   └── admin.js
├── images/             # Ảnh thương hiệu gốc
└── README.md
```

## Liên hệ quán (mặc định)

- **Địa chỉ**: Phố Kếu, Xã Xuân Lãng, Tỉnh Phú Thọ
- **Điện thoại / Zalo**: 0962 321 683

---
Thiết kế theo biển hiệu vàng – đỏ, tag “DA GIÒN” / “HƯƠNG VỊ ĐỘC QUYỀN”.
Sau khi admin nhập giá thật và món → sẵn sàng mở bán.
