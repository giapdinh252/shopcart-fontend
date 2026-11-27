# AGENTS.md — my-ecommerce-frontend

## Tổng quan dự án

Website thương mại điện tử xây dựng bằng Next.js App Router (`my-ecommerce-frontend`). Tuân thủ nghiêm ngặt ranh giới giữa các tầng kiến trúc và kiểm tra build trước khi hoàn tất tác vụ.

## Kiến trúc 6 tầng & Ranh giới trách nhiệm

Tổ chức mã nguồn theo đúng trách nhiệm của từng tầng sau:

1. **Cấu hình & Style:** `Dockerfile`, `next.config.ts`, `package.json`, `src/app/globals.css`.
2. **Nền tảng cốt lõi:** `src/constants/`, `src/lib/`, `src/stores/` và các hàm tiện ích thuần túy trong `src/utils/`. Không đặt logic render UI hay state đặc thù của từng trang vào tầng này.
3. **Models & Hooks:** `src/app/models/` cho kiểu dữ liệu/truy cập API và `src/hooks/` cho các hook quản lý state hoặc fetch dữ liệu tái sử dụng.
4. **Xác thực & Hồ sơ:** `src/app/(auth)/`, `src/app/(shop)/profile/` cùng `src/components/features/auth/`, `src/components/features/profile/`.
5. **Giỏ hàng, Thanh toán & Đơn hàng:** `src/app/(shop)/cart/`, `src/app/(shop)/checkout/`, `src/app/(shop)/orders/` cùng `src/components/features/cart/`, `src/components/features/checkout/`, `src/components/features/orders/`.
6. **Trang chủ, Danh mục & Chi tiết sản phẩm:** `src/app/(shop)/page.tsx`, `src/app/(shop)/categories/`, `src/app/(shop)/products/`, `src/components/home/`, `src/components/category/`, `src/components/layout/` và `src/components/features/product/` (`components/`, `skeletons/`, `views/`).

## Quy tắc viết code & Giới hạn cho AI Agent

- Tuân theo quy ước đặt tên và cấu trúc thư mục hiện có (`*View.tsx`, `*Skeleton.tsx`, các thư mục con theo tính năng dưới `src/components/features/`).
- Tránh dùng `any` khi đã có model hoặc kiểu TypeScript tương ứng trong `src/app/models/`.
- Giữ phạm vi thay đổi đúng với yêu cầu; không sửa các module không liên quan khi fix bug hoặc làm tính năng nhỏ.
- Với tính năng phức tạp hoặc các trường hợp biên (edge case) chưa rõ ràng, hãy làm rõ yêu cầu trước (`grill-me`) rồi mới viết thay đổi trên diện rộng.

## Kiểm thử & Quy trình Git

- Luôn chạy `npm run build` sau khi sửa code để kiểm tra kiểu TypeScript và quá trình biên dịch production của Next.js.
- Sửa hết lỗi build hoặc lint trước khi coi một tác vụ là hoàn tất.
- Giữ mỗi commit tập trung theo từng tầng hoặc từng tính năng với thông điệp theo chuẩn Conventional Commits rõ ràng.
