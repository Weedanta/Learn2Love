# Design Spec: Admin Responsive Sidebar Navigation

Date: 2026-07-25  
Status: Approved  

## Overview
This specification details the addition of a clean, modern, and responsive sidebar navigation layout for the Learn2Love admin dashboard (`/admin`). It replaces ad-hoc header text links with a unified, persistent navigation sidebar on desktop and a smooth slide-over drawer on mobile devices.

## User Requirements
1. **Responsive Layout**:
   - **Desktop (`>= 768px`)**: Fixed left sidebar containing brand branding, navigation links, user session info, and a logout button.
   - **Mobile (`< 768px`)**: Fixed top bar with brand mark and menu toggle button, opening a slide-over mobile drawer with a backdrop overlay.
2. **Unified Navigation**:
   - Quick navigation between **Events** (`/admin`), **Products** (`/admin/products`), and **Live Site** (`/`).
   - Active state highlighting based on current URL path.
3. **Clean Admin Pages**:
   - Remove redundant inline header links (e.g. `→ Kelola Produk` or `← Kelola Event`) from individual admin pages since navigation is centralized in the sidebar layout.
4. **Login Isolation**:
   - The `/admin/login` page remains isolated without the sidebar layout.

## Proposed Architecture & Components

### 1. `app/admin/sidebar.tsx` (Client Component)
- **State**: `isOpen` (boolean) for mobile drawer toggling, auto-closing on route navigation.
- **Path matching**: Uses `usePathname()` to highlight active navigation items:
  - Events: matches `/admin` or `/admin/events/*` (when path is not `/admin/products`).
  - Products: matches `/admin/products` or `/admin/products/*`.
- **User Email & Logout**: Accepts user email as prop, includes logout action form button.

### 2. `app/admin/layout.tsx` (Server Component Layout)
- Reads current user session or allows authentication check.
- Uses path checking or child layout wrapping so that `/admin/login` does not render the sidebar wrapper.
- Passes logged-in user email down to `AdminSidebar`.

### 3. Page Cleanup
- **`app/admin/page.tsx`**: Clean up top header by removing redundant "Kelola Produk" link and header logout form (now in sidebar).
- **`app/admin/products/page.tsx`**: Clean up top header by removing redundant "Kelola Event" link and header logout form.

## Verification Plan
1. **Automated Tests**:
   - Run `npm test` to ensure existing test suites pass.
2. **Manual Verification**:
   - Verify layout at desktop breakpoint (`>= 768px`) with fixed sidebar.
   - Verify layout at mobile breakpoint (`< 768px`) with mobile topbar and slide-over menu drawer.
   - Test navigation between Events list, Products list, new event/product pages, and login/logout flows.
