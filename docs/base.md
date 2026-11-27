# Mộc Mây Store (MMTT) — Tài liệu Kiến trúc Frontend

> Tài liệu chuẩn kiến trúc Frontend cho dự án Mộc Mây Store.  
> Tuân thủ mô hình Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS v4 và Ant Design v6.

---

## Mục lục

1. [Tổng quan dự án](#1-tổng-quan-dự-án)
2. [Tech stack](#2-tech-stack)
3. [Chạy dự án](#3-chạy-dự-án)
4. [Cấu trúc thư mục](#4-cấu-trúc-thư-mục)
5. [Quy tắc chia file & folder](#5-quy-tắc-chia-file--folder)
6. [Luồng dữ liệu & gọi API](#6-luồng-dữ-liệu--gọi-api)
7. [UI Component priority](#7-ui-component-priority)
8. [State management](#8-state-management)
9. [Auth & phân quyền](#9-auth--phân-quyền)
10. [Quy ước đặt tên](#10-quy-ước-đặt-tên)
11. [Quy tắc import](#11-quy-tắc-import)
12. [Giới hạn kích thước file](#12-giới-hạn-kích-thước-file)
13. [Checklist trước khi commit](#13-checklist-trước-khi-commit)

---

## 1. Tổng quan dự án

**Mộc Mây Store (MMTT)** — Website thương mại điện tử chuyên về Mỹ phẩm và Quần áo nữ với 2 vùng ứng dụng tách biệt hoàn toàn:

| Vùng | URL | Người dùng | Mô tả |
|---|---|---|---|
| **Storefront** | `/` | Khách hàng (public) | Xem danh mục, tìm kiếm sản phẩm, xem chi tiết, giỏ hàng, đặt hàng COD, gửi thông tin liên hệ |
| **Admin panel** | `/admin` | Quản trị viên (đăng nhập) | Dashboard thống kê doanh thu, quản lý danh mục, sản phẩm, tồn kho và xử lý đơn hàng |

> **Quy tắc bảo mật cơ bản:**
> - **Storefront**: Không lưu trữ state nhạy cảm, không chứa admin token.
> - **Admin**: Mọi route trong khu vực admin đều phải được bảo vệ qua Auth Guard (`(admin)/layout.tsx`).
> - **API**: API nghiệp vụ admin và public được phân quyền tách biệt ở tầng Backend.

---

## 2. Tech stack

| Thành phần | Phiên bản | Ghi chú |
|---|---|---|
| **Next.js** | 15 (App Router) | SSR/Server Component cho Storefront (tối ưu SEO); `'use client'` cho Admin panel |
| **React** | 19 | Thư viện UI cốt lõi |
| **TypeScript** | strict | Tuyệt đối **không dùng `any`** |
| **Tailwind CSS** | v4 | Layout, spacing, responsive; **chỉ dùng CSS token, không hard-code màu** |
| **Ant Design** | v6 | Thư viện component cho Admin panel |
| **@super/ui** | local vendor | `DataTable`, `AppSelect`, `Card`, `Text` (ưu tiên sử dụng khi có sẵn) |
| **Zustand** | — | Quản lý state toàn cục: `useAuthStore` (admin session), `useCartStore` (giỏ hàng), `useAppStore` (UI loading) |
| **Axios** | — | HTTP Client qua `axiosClient.ts` — **KHÔNG gọi fetch/axios trực tiếp trong component** |
| **Yarn 4** | corepack | Package manager chuẩn của dự án — **KHÔNG dùng npm/npx** |
| **dayjs** | — | Xử lý format ngày tháng, thời gian đơn hàng |

**Backend:**
- Nền tảng: **.NET 8 (C# 12)** Clean Architecture, EF Core 9, PostgreSQL (Neon Cloud).
- Production API: `https://web-kinh-doanh-api.onrender.com`
- Local API: `http://localhost:5181` / `https://localhost:7279`

---

## 3. Chạy dự án

```bash
# Cài đặt dependencies (bắt buộc dùng Yarn 4)
yarn install

# Chạy môi trường phát triển (Dev)
yarn dev             # http://localhost:3000

# Kiểm tra kiểu TypeScript & Lint
yarn lint

# Build production
yarn build

# Format mã nguồn
yarn format
```

**Biến môi trường** (cấu hình trong `.env.local`):

```env
# Backend API URL
NEXT_PUBLIC_API=https://web-kinh-doanh-api.onrender.com

# Domain ứng dụng
NEXT_PUBLIC_BASE_URL=https://toankhuong8502.github.io/web_kinh_doanh
```

**Tài khoản quản trị mặc định (Dev/Staging):**
- Tài khoản: `admin`
- Mật khẩu: `Admin@123456`

---

## 4. Cấu trúc thư mục

```text
src/
├── app/
│   ├── layout.tsx              # Root layout (AntdRegistry, Providers, metadata SEO)
│   ├── providers.tsx           # ThemeProvider, Global Notification, AuthInit
│   ├── globals.css             # Định nghĩa CSS tokens toàn cục (--primary, --ink, --line...)
│   │
│   ├── (public)/               # Storefront — dành cho khách hàng
│   │   ├── layout.tsx          # StoreHeader + StoreFooter public
│   │   ├── page.tsx            # Trang chủ: Hero banner, cam kết dịch vụ, sản phẩm nổi bật
│   │   ├── danh-muc/           # Danh mục sản phẩm
│   │   │   └── page.tsx
│   │   ├── san-pham/           # Bộ sưu tập sản phẩm (tìm kiếm, lọc danh mục)
│   │   │   ├── page.tsx
│   │   │   └── [slug]/         # Chi tiết sản phẩm (chọn size, số lượng, mua ngay)
│   │   │       └── page.tsx
│   │   ├── gio-hang/           # Giỏ hàng & Modal xác nhận đặt hàng (COD)
│   │   │   └── page.tsx
│   │   ├── uu-dai/             # Chương trình khuyến mãi, coupon
│   │   │   └── page.tsx
│   │   └── lien-he/            # Thông tin liên hệ & form gửi thắc mắc
│   │       └── page.tsx
│   │
│   └── (admin)/                # Admin panel — Route group bảo vệ bởi Auth Guard
│       ├── layout.tsx          # Auth guard + AdminShell layout (Sider, Header, Breadcrumb)
│       ├── login/              # Trang đăng nhập quản trị
│       ├── dashboard/          # Thống kê doanh thu, tổng quan đơn hàng & khách hàng
│       ├── san-pham/           # Quản lý sản phẩm (thêm, sửa, xóa, tải ảnh)
│       ├── don-hang/           # Quản lý đơn hàng (chi tiết đơn, cập nhật trạng thái)
│       ├── kho-hang/           # Theo dõi tồn kho (cảnh báo sắp hết/hết hàng)
│       └── khach-hang/         # Danh sách khách hàng và tin nhắn liên hệ
│
├── components/
│   ├── common/                 # Component dùng chung cả Storefront và Admin
│   │   ├── TableEmpty.tsx
│   │   ├── LoadingSpinner.tsx
│   │   └── ...
│   ├── public/                 # Component dành riêng cho Storefront
│   │   ├── StoreHeader.tsx
│   │   ├── StoreFooter.tsx
│   │   ├── ProductCard.tsx
│   │   ├── CategoryGrid.tsx
│   │   └── CheckoutModal.tsx
│   └── admin/                  # Component dành riêng cho Admin
│       ├── AdminHeader.tsx
│       ├── AdminSidebar.tsx
│       └── StatusBadge.tsx
│
├── lib/
│   ├── axiosClient.ts          # Axios instance + Interceptor (tự unwrap { data }, toast lỗi)
│   ├── authToken.ts            # Quản lý JWT Token (get, set, clear token an toàn)
│   ├── env.ts                  # Kiểm tra và bọc type-safe cho biến môi trường
│   ├── api/                    # Hàm gọi API — 1 file tương ứng 1 domain nghiệp vụ
│   │   ├── sanPham.ts          # fetchSanPhamList, fetchSanPhamDetail, saveSanPham...
│   │   ├── danhMuc.ts          # fetchDanhMucList
│   │   ├── donHang.ts          # createDonHang, fetchDonHangList, updateOrderStatus...
│   │   ├── lienHe.ts           # submitLienHe, fetchLienHeList...
│   │   └── auth.ts             # login, logout, getMe...
│   ├── types/                  # Khai báo TypeScript types/interfaces — 1 file per domain
│   │   ├── sanPham.ts
│   │   ├── danhMuc.ts
│   │   ├── donHang.ts
│   │   ├── lienHe.ts
│   │   └── auth.ts
│   ├── constants/              # Hằng số toàn dự án
│   │   ├── routes.ts           # Định nghĩa ROUTES.STORE và ROUTES.ADMIN
│   │   └── storage.ts          # Định nghĩa key lưu trữ localStorage
│   └── utils/                  # Helper thuần (pure functions)
│       ├── format.ts           # formatPrice, formatPhoneNumber...
│       ├── string.ts           # toSlug, truncate...
│       └── date.ts             # formatDate, formatRelativeTime...
│
├── stores/                     # Zustand stores
│   ├── useAuthStore.ts         # Quản lý admin user, token, trạng thái đăng nhập
│   ├── useCartStore.ts         # Quản lý giỏ hàng storefront (sync localStorage)
│   └── useAppStore.ts          # Quản lý global loading, toast, trạng thái UI
│
└── hooks/                      # Custom hooks dùng chung
    ├── useFetch.ts             # Wrapper chuẩn đọc dữ liệu (Read)
    └── useAsyncAction.ts       # Wrapper chuẩn ghi/thao tác dữ liệu (Write/Mutation)
```

---

## 5. Quy tắc chia file & folder

### 5.1 Màn hình Admin đơn giản (< 300 dòng)

```text
(admin)/don-hang/
├── page.tsx               # Server Component — export metadata trang
├── index.tsx              # 'use client' — UI điều phối và hiển thị chính
├── const.tsx              # Cột bảng (columns), dropdown options, giá trị mặc định
├── type.ts                # Type/interface riêng cho màn hình đơn hàng
└── useDonHang.ts          # Custom ViewModel hook (nếu có logic tính toán/fetch)
```

### 5.2 Màn hình Admin phức tạp (Nhiều modal, filter, table lớn)

```text
(admin)/san-pham/
├── page.tsx
├── index.tsx
├── const.tsx
├── type.ts
├── columns.tsx            # Danh sách columns bảng tách riêng
├── useSanPham.ts          # ViewModel hook chính quản lý filter, pagination, actions
├── SanPhamFormModal.tsx   # Modal thêm mới / chỉnh sửa sản phẩm
├── SanPhamDeleteModal.tsx # Modal xác nhận xóa
└── components/
    ├── SanPhamFilterBar.tsx
    └── SanPhamImageUpload.tsx
```

### 5.3 Trang Public (Storefront)

```text
(public)/san-pham/[slug]/
├── page.tsx               # Server Component — Fetch data trước trên server phục vụ SEO
└── SanPhamDetail.tsx      # Client Component — Xử lý tương tác chọn size, số lượng, thêm giỏ hàng
```

> **Nguyên tắc phân tách:**
> - Storefront ưu tiên **Server Components** để tối ưu hóa SEO và tốc độ tải trang ban đầu.
> - Admin panel sử dụng **Client Components** (`'use client'`) cho toàn bộ màn hình tương tác.

### 5.4 Bảng quyết định khi nào cần tách file

| Điều kiện | Hành động |
|---|---|
| File vượt **600 dòng** | **Tách ngay lập tức — Đây là hard limit** |
| File từ **400–600 dòng** | Cân nhắc tách sớm để giữ code dễ bảo trì |
| Có ≥ 3 columns hoặc options dropdown lớn | Chuyển sang `const.tsx` hoặc `columns.tsx` |
| Nhiều types/interfaces nội bộ | Chuyển sang `type.ts` |
| Logic phức tạp (nhiều state, effect, API) | Tách thành hook `useXxx.ts` |
| Modal có form nhập liệu chi tiết | Tách thành file riêng `XxxModal.tsx` |
| Logic tính toán thuần túy (format, parse) | Tách thành helper `xxxUtils.ts` |
| Component dùng chung **2–3 màn hình cùng mục** | Đặt tại thư mục cha liền kề |
| Component dùng chung **toàn bộ dự án** | Đặt tại `src/components/common/` |

---

## 6. Luồng dữ liệu & gọi API

### 6.1 Chuẩn Response Envelope từ Backend

Toàn bộ API backend .NET của dự án đều trả về cấu trúc thống nhất:

```ts
{
  "success": boolean,
  "message": string,
  "data": T,
  "errors": Record<string, string[]> | null
}
```

- `axiosClient` interceptor được cấu hình tự động kiểm tra `response.data.success`.
- Nếu `success === true`, interceptor tự động unwrap và trả về trực tiếp `data`.
- Nếu `success === false` hoặc HTTP code lỗi (400, 404, 409, 500), tự động hiển thị notification/toast lỗi chi tiết từ `message` hoặc `errors` và reject Promise.

### 6.2 Đọc dữ liệu (Read) — Dùng wrapper hook `useFetch`

```tsx
// Trong component hoặc custom hook:
const { data: sanPhamList, isLoading, reload } = useFetch(
  () => fetchSanPhamList(filterParams),
  [filterParams] // Tự động refetch khi tham số filter thay đổi
);
```

### 6.3 Ghi dữ liệu (Write / Mutation) — Dùng wrapper hook `useAsyncAction`

```tsx
const [handleSave, isSaving] = useAsyncAction(async (values: SanPhamFormInput) => {
  await saveSanPham(values);
  message.success('Cập nhật sản phẩm thành công');
  setModalVisible(false);
  await reloadList(); // Reload lại dữ liệu sau khi mutate thành công
});
```

### 6.4 Quy tắc tại tầng API (`lib/api/*.ts`)

```ts
// ✅ Đúng — Tổ chức theo domain, typed input/output rõ ràng
export async function fetchSanPhamList(params: SanPhamListParams): Promise<PagedResult<SanPhamItem>> {
  return await axiosClient.get('/api/products', { params });
}

export async function createDonHang(payload: CreateDonHangInput): Promise<OrderCreatedDto> {
  return await axiosClient.post('/api/orders', payload);
}

// ❌ Nghiêm cấm:
// - Gọi fetch() hoặc axios trực tiếp bên trong UI Component
// - Khai báo interface/type trực tiếp trong file lib/api (phải đặt ở lib/types)
// - Bỏ qua error handling hoặc nuốt lỗi âm thầm
```

---

## 7. UI Component priority

> **Thứ tự ưu tiên khi chọn component xây dựng giao diện:**

```text
1. @super/ui (nếu có)   → DataTable, AppSelect, Card, Text, SearchBar
2. antd                 → Button, Input, Form, Modal, Table, Tabs, Dropdown
3. @ant-design/icons    → Bộ icon chuẩn
4. Tailwind CSS         → Xử lý Layout, Flexbox, Grid, Spacing, Responsive
```

### Màu sắc — BẮT BUỘC dùng CSS Tokens

Toàn bộ màu sắc phải sử dụng CSS tokens được khai báo trong `globals.css`:

```css
--primary: #0f766e;        /* Màu chủ đạo xanh Mộc Mây */
--primary-dark: #115e59;   /* Màu nhấn khi hover */
--primary-soft: #e7f3f1;   /* Nền phụ dịu nhẹ */
--ink: #1f2937;            /* Màu chữ chính */
--muted: #6b7280;          /* Màu chữ phụ */
--surface-1: #f7f8f6;      /* Nền trang */
--surface-2: #ffffff;      /* Nền card / modal / bảng */
--line: #e5e7eb;           /* Đường phân cách / border */
```

```tsx
// ✅ Đúng — Dùng CSS tokens qua Tailwind v4 syntax
<div className="bg-(--surface-2) text-(--ink) border border-(--line) p-4 rounded-lg">
  <button className="bg-(--primary) hover:bg-(--primary-dark) text-white font-medium px-4 py-2 rounded">
    Lưu thay đổi
  </button>
</div>

// ❌ Sai — Tuyệt đối không hard-code mã màu hoặc class Tailwind tùy ý
<div className="bg-white text-gray-800 border-gray-200">
  <button className="bg-[#0f766e] text-white">Lưu</button>
</div>
```

---

## 8. State management

| Store | Phạm vi | Mô tả dữ liệu | Lưu trữ |
|---|---|---|---|
| `useAuthStore` | Admin | Lưu `adminUser`, `accessToken`, trạng thái `isAuthenticated` | `localStorage` (`mmtt:admin:auth`) |
| `useCartStore` | Storefront | Lưu mảng `cartItems`, `cartSubtotal`, các thao tác thêm/xóa/sửa giỏ hàng | `localStorage` (`mmtt-cart`) |
| `useAppStore` | Global | Trạng thái loading toàn cục, sidebar thu phóng, thông báo toast | Bộ nhớ ứng dụng |

**Nguyên tắc sử dụng state:**
- **Local State**: Thuộc về 1 component duy nhất → Dùng `useState` hoặc `useReducer`.
- **Shared State**: Dùng chung giữa 2–3 component cha-con trực tiếp → Truyền qua `props`.
- **Global State**: Cần truy cập ở nhiều trang, hoặc cần lưu bền vững qua reload trang → Dùng **Zustand store**.

---

## 9. Auth & phân quyền

```text
Storefront (Khách hàng):  Public 100% — Không yêu cầu đăng nhập khi xem hàng và đặt hàng COD.
Admin panel (Quản trị):   Private 100% — Bắt buộc đăng nhập tài khoản nhân viên / quản trị.
```

### Triển khai Auth Guard tại `src/app/(admin)/layout.tsx`

```tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/useAuthStore';
import { AdminShell } from '@/components/admin/AdminShell';
import { FullPageLoading } from '@/components/common/FullPageLoading';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isInitialized } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.replace('/admin/login');
    }
  }, [isInitialized, isAuthenticated, router]);

  if (!isInitialized || !isAuthenticated) {
    return <FullPageLoading text="Đang xác thực quyền truy cập..." />;
  }

  return <AdminShell>{children}</AdminShell>;
}
```

---

## 10. Quy ước đặt tên

| Đối tượng | Quy ước | Ví dụ thực tế |
|---|---|---|
| Component UI | `PascalCase.tsx` | `ProductCard.tsx`, `CheckoutModal.tsx`, `StoreHeader.tsx` |
| Page điều phối | `index.tsx` | `index.tsx` |
| Custom Hook | `useCamelCase.ts` | `useSanPham.ts`, `useDonHang.ts`, `useCart.ts` |
| API Function | `camelCase` | `fetchSanPhamList`, `createDonHang`, `submitLienHe` |
| Type / Interface | `PascalCase` | `SanPhamItem`, `CreateOrderInput`, `OrderStatus` |
| Hằng số (biến) | `UPPER_SNAKE_CASE` | `MAX_UPLOAD_SIZE`, `ROUTES.ADMIN.DASHBOARD` |
| Thư mục màn hình | `kebab-case` | `san-pham/`, `don-hang/`, `kho-hang/` |
| Utils / Helpers | `camelCase.ts` | `format.ts`, `dateUtils.ts`, `stringUtils.ts` |
| Cột bảng dữ liệu | `xxxColumns.tsx` | `orderColumns.tsx`, `productColumns.tsx` |

---

## 11. Quy tắc import

Tất cả các file mã nguồn phải tuân thủ thứ tự import có tổ chức:

```tsx
// 1. React & Next.js core
import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';

// 2. Thư viện bên thứ ba (antd, dayjs...)
import { Button, Modal, Form, message } from 'antd';
import dayjs from 'dayjs';

// 3. Thư viện component nội bộ / vendor (@super/*)
import { DataTable } from '@super/ui';

// 4. Import từ bên ngoài thư mục hiện tại (Bắt buộc dùng alias @/)
import { ROUTES } from '@/lib/constants/routes';
import { fetchSanPhamList } from '@/lib/api/sanPham';
import { useAuthStore } from '@/stores/useAuthStore';
import { formatPrice } from '@/lib/utils/format';

// 5. Import cùng thư mục (Dùng relative ./)
import { COLUMNS } from './const';
import { type SanPhamItem } from './type';
import { SanPhamFormModal } from './SanPhamFormModal';
```

> **Nguyên tắc vàng:** Import từ bên ngoài thư mục màn hình hiện tại → dùng `@/`. Import các file liên quan cùng thư mục → dùng `./`.

---

## 12. Giới hạn kích thước file

| Ngưỡng dòng code | Trạng thái | Hành động bắt buộc |
|---|---|---|
| **< 400 dòng** | ✅ Chuẩn | Giữ cấu trúc gọn gàng, đọc hiểu tốt |
| **400 – 600 dòng** | ⚠️ Cảnh báo | Xem xét tách các block modal, columns bảng hoặc sub-components |
| **> 600 dòng** | ❌ Vi phạm | **Bắt buộc phải tách file ngay lập tức (Hard limit)** |

**Quy trình ưu tiên khi tách file lớn:**
1. Chuyển cấu hình cột bảng và danh sách options sang `const.tsx` hoặc `columns.tsx`.
2. Chuyển định nghĩa TypeScript types sang `type.ts`.
3. Tách các Modal nhập liệu phức tạp thành `XxxModal.tsx`.
4. Tách các cụm giao diện độc lập thành components con trong thư mục `components/`.
5. Tách logic xử lý state, side effects, gọi API sang hook `useXxx.ts`.
6. Tách các hàm tính toán, định dạng dữ liệu sang `xxxUtils.ts`.

---

## 13. Checklist trước khi commit

Mỗi lập trình viên và trợ lý AI phải kiểm tra nghiêm ngặt checklist sau trước khi tạo commit:

```text
[ ] yarn lint          → 0 lỗi, 0 warning không kiểm soát
[ ] yarn build         → Build production thành công, 0 lỗi TypeScript
[ ] Không sót console.log, console.debug hoặc debugger
[ ] Không hard-code URL API (phải truy cập qua NEXT_PUBLIC_API)
[ ] Không hard-code mã màu (phải sử dụng CSS token chuẩn của Mộc Mây)
[ ] Tuyệt đối không dùng kiểu `any` trong code mới
[ ] Commit message đúng định dạng: feat/fix/refactor(scope): mô tả ngắn gọn, rõ ràng
```

---

*Tài liệu được cập nhật và chuẩn hóa cho dự án Mộc Mây Store (MMTT).*
