# SpringOne Implementation Plan

## Goal Description

Build "Project SpringOne", a modern e-commerce website for introducing and selling electronic components. The website will have a bright, modern UI and include functionalities such as a shopping cart, user registration, and an admin panel for product management. The project will be built with the latest Next.js 2026, styled with Tailwind CSS and Radix UI (Shadcn UI), and will use Supabase for the database and authentication, Cloudinary for image hosting, and Vercel for deployment. Online payments are deferred for the future.

## User Review Required

> [!IMPORTANT]
>
> - Please review the proposed **Database Schema** to ensure it captures all minimum requirements for products and orders.
> - The initial checkout process will be designed to collect shipping information and create an order in the database with a "Pending Payment" status, since no direct online payment gateways (like Stripe or VNPay) are integrated yet. Is this acceptable?
> - For Radix UI / Headless UI, I plan to use **Shadcn UI** as it provides an excellent wrapper around Radix UI primitives with Tailwind CSS.

## Proposed Architecture and Stack

- **Framework:** Next.js (App Router, latest version)
- **Styling:** Tailwind CSS (latest) + Shadcn UI (Radix UI primitives)
- **Database & Auth:** Supabase
- **Media Storage:** Cloudinary
- **Deployment:** Vercel

## File Structure & Proposed Changes

The project will be organized natively using the Next.js App Router:

### `src/app` (Routes)

- #### [NEW] `src/app/(storefront)/page.tsx`
  Main landing page with a modern, bright UI showcasing featured electronic components.
- #### [NEW] `src/app/(storefront)/products/page.tsx`
  Product listing page with basic filtering/search capabilities.
- #### [NEW] `src/app/(storefront)/cart/page.tsx`
  Shopping cart and checkout form (collecting user details for manual payment).
- #### [NEW] `src/app/(auth)/login/page.tsx` & `register/page.tsx`
  Supabase authentication pages.
- #### [NEW] `src/app/(admin)/dashboard/page.tsx`
  Admin panel root.
- #### [NEW] `src/app/(admin)/products/page.tsx`
  Interface to add, edit, or delete products.

### `src/components` (UI)

- #### [NEW] `src/components/ui/*`
  Shadcn UI components (Buttons, Inputs, Dialogs, Cards, etc.)
- #### [NEW] `src/components/layout/*`
  Headers, Footers, and Admin Sidebar.
- #### [NEW] `src/components/storefront/ProductCard.tsx`
  Display individual electronic components.

### `src/lib` (Utilities)

- #### [NEW] `src/lib/supabase/client.ts` & `server.ts`
  Supabase connection utilities.
- #### [NEW] `src/lib/cloudinary.ts`
  Helper functions for uploading product images.

## Database Schema (Supabase)

1. **profiles**: `id` (references auth.users), `full_name`, `role` (admin/customer), `created_at`.
2. **products**: `id`, `name`, `description`, `price_vnd`, `image_url`, `stock_quantity`, `category`, `created_at`.
3. **orders**: `id`, `user_id`, `status` (pending, completed, cancelled), `total_amount_vnd`, `shipping_address`, `phone_number`, `created_at`.
4. **order_items**: `id`, `order_id`, `product_id`, `quantity`, `price_at_time`.

## Verification Plan

### Automated Tests

- Run `npm run lint` and `npm run build` to ensure the core static configuration and Next.js setup are robust.
- Setup a dummy test script to verify environment variables for Supabase and Cloudinary are correctly loaded.

### Manual Verification

1. **UI/Styling:** Start the development server locally (`npm run dev`) and verify that the homepage renders correctly with the Next.js and Tailwind setup.
2. **Authentication:** Create a test user via the signup page and verify the session state.
3. **Database & Cloudinary:** Inside the Admin panel, test uploading a dummy product image to Cloudinary and saving the product record to Supabase. Verify it appears on the storefront.
