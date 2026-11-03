# ShopMate

Private product and price catalogue for a two-person shop. Find a product, see its photo, remember its selling price. Not an e-commerce site.

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · shadcn-style components (Radix) · Lucide · Supabase (Postgres, Auth, Storage, RLS) · Vercel

---

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. **SQL Editor** → open `supabase/migrations/001_init.sql`. Replace `person1@example.com` and `person2@example.com` with the two real emails. Run it. This creates tables, indexes, RLS policies, the `shop-images` storage bucket and its policies.
3. **Authentication → Users → Add user → Create new user.** Create both accounts with the same emails and a strong password each. Tick **Auto Confirm User**.
4. **Authentication → Sign In / Providers → Email:** turn **off** "Allow new users to sign up". Nobody else can register.
5. **Project Settings → API:** copy the **Project URL** and the **anon public** key.
6. Check **Storage:** bucket `shop-images` exists and is public.

The `service_role` key is never used. Do not add it anywhere.

## 2. Run locally

```bash
cp .env.example .env.local   # fill in the two values
npm install
npm run dev                  # http://localhost:3000
```

## 3. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Vercel → **Add New → Project** → import the repo (framework: Next.js, nothing to change).
3. **Environment Variables:** add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Deploy. Optionally, Supabase → Authentication → URL Configuration → set Site URL to your Vercel URL.
5. On each phone: open the site → browser menu → **Add to Home Screen**.

## Security model

- Middleware redirects anyone not signed in to `/login`.
- RLS on `categories`, `products` and storage allows access **only** if the signed-in email is in `allowed_users`. Even a leaked anon key cannot read data without an authorized login.
- `allowed_users` has RLS enabled and no policies, so the API cannot read or change it. Change emails in the SQL Editor.
- Images are in a public bucket under random file names (never listed publicly). Anyone with an exact image URL can open that image; product data cannot be read without logging in.

## Behaviour notes

- Prices are `numeric(10,2)` in the database, shown as `रु. 350`. Profit is shown only when a purchase price exists.
- Category deletion: `ON DELETE RESTRICT` in the database. The app asks you to move the products to another category, or tick a confirmation to delete them too. Nothing is deleted silently.
- Images are resized to max 1000px and converted to WebP (JPEG on browsers that cannot encode WebP) before upload.
- Search is instant across name, brand and category, on every product.
- Changes by one user show for the other after a page refresh or navigation (no realtime sync, by design, to stay simple).

## Structure

```
app/
  login/                 sign-in page
  (app)/                 protected area: dashboard, categories, products, settings
components/              cards, forms, nav, search, modals (ui/ = primitives)
lib/supabase/            browser, server, middleware clients
lib/images.ts            compress / upload / remove images
supabase/migrations/     001_init.sql
```
