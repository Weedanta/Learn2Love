# Learn2Love

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-20232a?logo=react&logoColor=61dafb)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0ea5e9?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-1f8f5f?logo=supabase&logoColor=white)](https://supabase.com)

The website for Learn2Love, a wellness and self-love community for women in Indonesia. Visitors can browse events and merchandise, contact the team about partnerships, and join the community on WhatsApp. The team updates events and products from a built-in admin panel, without a redeploy.

**[View the live site](https://learn2-love.vercel.app)**

![Learn2Love home page](docs/screenshots/home.webp)

| Events | Links |
| --- | --- |
| ![Events page with a past yoga and journaling session](docs/screenshots/events.webp) | ![Links page with community and social buttons](docs/screenshots/links.webp) |

## Features

**Public site**

- Home page with a hero carousel, brand partners, upcoming events, testimonials, partnership services and products
- Events page that separates upcoming from past events, with a detail dialog for each one
- Link-in-bio page at `/links` for social profiles
- Page metadata, Open Graph images, sitemap, robots rules and a web app manifest

**Admin panel**

- Email and password sign-in through Supabase Auth
- Create, edit and delete events and products
- Draft, upcoming and past statuses for events
- Image uploads that are resized and compressed in the browser first

The public site is mostly in English. The admin panel is in Indonesian, for the team that uses it.

## How it works

```mermaid
flowchart LR
    Visitor --> Pages[Server Components]
    Pages --> Cache[Next.js data cache]
    Cache --> DB[(Supabase Postgres)]
    Admin --> Proxy[proxy.ts session check]
    Proxy --> Panel[Admin panel]
    Panel --> Actions[Server Actions]
    Actions --> DB
    Actions -. expire cache tag .-> Cache
    Panel -- compressed images --> Storage[(Supabase Storage)]
```

**Fresh content from a shared cache.** Event and product queries are cached and shared by all visitors. Saving in the admin panel expires the matching cache tag, so the edit shows on the next request. A 60-second revalidation covers changes made directly in the database. Failed queries throw inside the cache function, so an outage never gets cached as "no events".

**Events expire on their own.** An event moves to the past section once its date has gone by in Jakarta time, even if nobody updates its status.

**Auth is checked twice.** `proxy.ts` redirects signed-out visitors away from `/admin`. Server Actions can be called without going through a page, so each create, update and delete action checks the user again. The proxy only runs on admin routes, which means public pages never wait for a session lookup.

**Motion stays light.** Reveal and scroll effects run in CSS on opacity and transforms. Lenis, the smooth-scrolling library, is only downloaded on devices with a mouse, and never for visitors who prefer reduced motion.

**Uploads are compressed before they leave the browser.** A canvas-based helper steps down through image sizes and JPEG quality levels, aiming for a file under 2 MB. It has no dependencies.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript in strict mode |
| Styling | Tailwind CSS 4, custom CSS |
| Data, auth and storage | Supabase |
| Motion | CSS animations, Lenis |
| Testing and linting | Node.js test runner, ESLint |
| Hosting | Vercel |

## Getting started

You need Node.js 20.9 or newer and a [Supabase](https://supabase.com) project.

1. Clone the repository and install the dependencies.

   ```bash
   git clone https://github.com/Weedanta/Learn2Love.git
   cd Learn2Love
   npm install
   ```

2. Create a `.env.local` file in the project root.

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-key
   ```

3. Set up Supabase as described below.

4. Start the development server and open [http://localhost:3000](http://localhost:3000).

   ```bash
   npm run dev
   ```

### Supabase setup

The app expects two tables and two public storage buckets:

| Resource | Purpose | Reference |
| --- | --- | --- |
| `events` table | Event details, dates and status | `EventRow` in [`lib/events.ts`](lib/events.ts) |
| `products` table | Merchandise shown on the home page | `ProductRow` in [`lib/products.ts`](lib/products.ts) |
| `event-images` bucket | Event photos | [`event-form.tsx`](app/admin/events/event-form.tsx) |
| `product-images` bucket | Product photos | [`product-form.tsx`](app/admin/products/product-form.tsx) |

Both tables also need a `created_by` column that references `auth.users`.

Enable row level security on both tables. Anonymous visitors should only be able to read, and only admins should be able to write. The app has no sign-up page, so turn off public sign-ups in Supabase Auth and add admin accounts from the Supabase dashboard.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `node --test` | Run the content and link tests |

## Project structure

```text
app/
  admin/         Admin panel, sign-in and Server Actions
  components/    Shared UI, including event cards and the image upload field
  events/        Events page
  lib/           Site URL and external links
  links/         Link-in-bio page
  home-client.tsx
  page.tsx
lib/
  supabase/      Supabase clients for browser, server, proxy and public reads
  auth.ts        User checks for admin pages and actions
  events.ts      Cached event queries
  products.ts    Cached product queries
tests/           Content and link tests
proxy.ts         Session refresh and admin route guard
```

## Author

Designed and developed by [Weedanta](https://github.com/Weedanta).

The Learn2Love name, logo and photos belong to their respective owners and are not licensed for reuse.
