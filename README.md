This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Chạy local và Docker — F2-06

Xem [LOCAL_DEVELOPMENT.md](../docs/LOCAL_DEVELOPMENT.md) tại gốc workspace để chạy Backend/Frontend trên Windows với PostgreSQL/Redis Docker qua loopback, hoặc chạy toàn bộ bằng Compose.

- Local: đặt `NEXT_PUBLIC_API_URL=http://localhost:3000`, chạy `npm run dev -- --port 3001`.
- Compose build URL API bằng build argument; thay URL phải rebuild image. Biến này là URL công khai, không chứa credential; client tự thêm `/api/v1`.
- Image phục vụ cổng `3000`, host local `127.0.0.1:3001`; runtime dùng user `node`. Context loại `.env*`, khóa, log và artifact local.
- Build Windows giữ `npm run build` mặc định; Docker dùng `npm run build -- --webpack` vì lỗi resolver Google Fonts của Turbopack trên Linux với Next 16.4 hiện tại.
- Swagger backend vẫn hoạt động trong Compose local (`APP_ENV=development`), tắt hoàn toàn khi backend production.

## Khôi phục mật khẩu và Google — F2-07

Hướng dẫn cấu hình/nghiệm thu: [AUTH_RECOVERY_AND_GOOGLE.md](../docs/AUTH_RECOVERY_AND_GOOGLE.md) ở gốc workspace.

- Quên mật khẩu dùng modal 3 bước email → OTP → mật khẩu mới, không đổi URL hoặc gửi liên kết email. OTP 6 số có hạn 5 phút/tối đa 5 lần sai; gửi lại sau 60 giây/tối đa 5 lần mỗi giờ. Hai route reset cũ chuyển về login; Google dùng `/auth/google/callback` như trước.
- Reset thành công hỏi có thu hồi phiên khác không; không tự đăng nhập. Giữ phiên hiện tại chỉ khi thuộc đúng tài khoản reset. Quyết định có hạn 5 phút.
- Google trùng email tài khoản mật khẩu yêu cầu nhập đúng mật khẩu trước liên kết. Google-only tiếp tục dùng Google.
- Quyền reset chỉ cấp sau OTP đúng, giữ trong RAM và xóa khi đóng modal; không đọc token reset từ URL. Mã Google vẫn dùng fragment tạm thời; access/refresh không đưa vào URL. Session mới vẫn qua store/lock/cache boundary hiện có.
- Backend cần credential mail để gửi OTP; `AUTH_FRONTEND_URL` và cấu hình Google phục vụ OAuth. Không thêm client secret vào `NEXT_PUBLIC_*`.
- Phiên backend mới có `sid`; các token cũ cần đăng nhập lại một lần. Logout một phiên nay thu hồi access token của phiên đó ở backend.

## Design System — F5-01

- Nguồn token duy nhất là `src/app/globals.css` (Tailwind v4 `@theme`): màu thương hiệu, bề mặt, chữ, viền, trạng thái, focus, radius, shadow và font hệ thống có hỗ trợ tiếng Việt. Không tải font ngoài và không thêm UI library.
- Dùng utility semantic thay cho mã màu viết trực tiếp: `bg-primary`, `bg-surface`, `bg-surface-muted`, `text-ink`, `text-ink-secondary`, `text-ink-muted`, `border-line`, `border-line-control`, `text-danger`, `bg-danger-surface`, `text-success`, `text-warning`, `text-info`. `accent` chỉ dùng làm nền/nhấn trên nền tối, không dùng làm chữ trên nền sáng.
- Chữ thông tin tối thiểu 12px; input/select dùng 16px ở mobile và 14px từ `sm` để tránh tự động zoom. Thang tiêu đề giữ theo Tailwind: `text-2xl` cho tiêu đề mục, `text-3xl md:text-4xl` cho tiêu đề trang.
- Bề mặt dùng `rounded-control` (12px), `rounded-badge` (8px), `rounded-card` (16px), `rounded-panel` (24px), `rounded-pill`.
- Trang dùng `page-container` để có max-width 80rem và gutter 16/24/48px theo mobile/tablet/desktop. Trang hẹp hơn đặt biến `[--page-max:64rem]` hoặc `[--page-max:56rem]` trên cùng phần tử. Màu minh họa riêng của category/promo không đổi thành màu semantic.
- Định dạng hiển thị dùng chung tại `src/utils/format.ts`: tiền VND qua `formatVND`, điểm đánh giá qua `formatRating` (một chữ số thập phân, dấu phẩy), ngày giờ qua `formatDateVI` (`dd/MM/yyyy HH:mm`, không giây). Giữ giá 0 thật; dữ liệu thiếu hiển thị `—` hoặc fallback do nơi gọi truyền vào.
- Phạm vi ngôn ngữ F5-01 là các màn hình đang hoạt động thật (auth, hồ sơ, giỏ hàng, thanh toán, đơn hàng, danh mục, PDP). Nội dung mock ở Home, Header/Footer và `ProductReviewsSection` chỉ nhận token/style; việc thay bằng dữ liệu thật thuộc Phase 7. Không hard-code phí vận chuyển trong UI; dùng báo giá backend.
- F5-02 mới là nơi tạo primitive dùng chung (Button/Input/Dialog/Table/Badge/Pager và trạng thái async). F5-01 không đổi API, hook, nghiệp vụ hay dependency.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Session frontend — F2-04

- Giữ bearer token và contract backend hiện tại. `NEXT_PUBLIC_API_URL` là URL gốc API; client thêm `/api/v1`. Không đưa token/credential vào cấu hình public hoặc log.
- Một bản ghi `my-ecommerce:session` lưu user, access/refresh token và UUID phiên; Zustand giữ trạng thái dùng trong tab. Login, refresh, logout và cập nhật profile dùng chung các action thay vì ghi storage riêng lẻ.
- UUID dùng `crypto.randomUUID` khi có; fallback UUID v4 từ `crypto.getRandomValues` cho môi trường thiếu API này, không dùng `Math.random`. Login/migrate legacy không phụ thuộc vào sự hiện diện của Web Locks hoặc `randomUUID`.
- Lần đầu mở ứng dụng, chuyển dữ liệu legacy (`auth-store` và ba key token/user cũ) nếu nhất quán; bản ghi thiếu/mâu thuẫn cần đăng nhập lại. Refresh giữ UUID phiên; đăng nhập lại tạo UUID mới, kể cả cùng tài khoản.
- Nhiều request 401 trong cùng tab dùng một Promise refresh. Các tab cùng origin dùng **Web Locks** để tuần tự hóa refresh và thay đổi storage; sau khi lấy khóa phải đọc lại token đã được tab khác rotate. `storage` events đồng bộ login/logout/token/profile giữa các tab.
- Web Locks cần trình duyệt hỗ trợ và secure context (HTTPS hoặc localhost). Không hỗ trợ/bị trình duyệt từ chối: khi access token hết hiệu lực cần đăng nhập lại, không tự refresh thiếu khóa. Nếu storage không dùng được, phiên hiện tại hoạt động trong RAM và cũng yêu cầu đăng nhập lại khi hết access token.
- Login/register/OTP/refresh/logout không tự kích hoạt refresh khi trả 401. Mỗi request được retry tối đa một lần; request 401 đến muộn dùng token đã rotate, không gọi refresh lần nữa. Login sai giữ người dùng tại form với lỗi; interceptor không tự chuyển trang.
- Refresh 401 xóa đúng phiên bị từ chối; lỗi mạng/timeout/5xx giữ phiên để thử lại. Khi logout, UI xóa phiên ngay, sau đó lấy khóa và thu hồi refresh token mới nhất của chính phiên đó. Nếu server không liên lạc được, logout cục bộ vẫn hoàn tất; thu hồi server chưa được xác nhận.
- Nếu backend đã rotate nhưng storage ghi lỗi, tab giữ token mới trong RAM và bỏ record cũ theo ownership khi có thể; không dùng lại refresh token đã tiêu thụ. Logout đang chờ vẫn lấy được token vừa rotate để thu hồi. Phiên RAM cần đăng nhập lại khi access token mới hết hạn.
- Phản hồi hoặc mutation của phiên cũ không được sử dụng trong phiên mới. Key SWR riêng tư chứa UUID, không chứa token. `SessionProvider` đổi cache và remount cây client khi đổi phiên để reset cả form profile/checkout, địa chỉ, coupon và mutation state. Điều này cũng làm cache public trong boundary tải lại khi thay đổi phiên.
- Từ F2-07, logout thu hồi cả Access Token của sid đó ở backend; quyền và ownership vẫn được kiểm tra như trước.

### Kiểm tra tự động

```bash
npm run test
npm run lint
npm run build
```

Vitest 4, jsdom và Testing Library là devDependencies. Phiên bản Vitest 4 được chọn để tương thích `@types/node` 20 hiện có; không nâng runtime dependency để cài test runner.

Tests dùng Axios adapter giả lập HTTP, storage jsdom và Web Locks tuần tự hóa trong test; không đọc `.env`, gọi backend/Redis, gửi mail hoặc dùng tài khoản thật. Hai tab được mô phỏng bằng hai module graph có Zustand/Promise riêng, cùng chia sẻ storage và khóa. Các test UI mount LoginForm, SWR hooks và SessionProvider thật. Đây không phải browser E2E hay kiểm chứng triển khai HTTPS thực tế.

### Checklist nghiệm thu trên trình duyệt

Với hai tài khoản **kiểm thử** có dữ liệu khác nhau:

1. Login, tải lại trang: user và token rotation còn nhất quán; nhập sai mật khẩu chỉ hiện lỗi form.
2. Mở hai tab cùng origin. Cho access token hết hạn rồi đồng thời tải cart/orders/profile: chỉ một refresh tiêu thụ token cũ, cả hai tab tiếp tục sử dụng được.
3. Logout hoặc đăng nhập tài khoản B ở một tab: tab còn lại cập nhật, không còn dữ liệu/form/coupon của A. Kiểm tra cả trường hợp request cũ đang chậm.
4. Mất mạng hoặc backend trả 5xx khi refresh: không tự logout; sau khôi phục có thể thử lại. Refresh 401 yêu cầu đăng nhập lại.
5. Trình duyệt không có Web Locks hoặc chặn storage: login vẫn dùng được, nhưng hết access token thì cần login lại.
