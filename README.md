# KiritoPaws

A pet supply shop and pet adoption board, built with Next.js and Supabase. Customers shop with cash on delivery, people list pets for adoption, and admins manage products, orders and adoption requests.

**Live demo:** https://kiritopaws.vercel.app/

## Screenshots

Taken with sample data.

| Home                                         | Shop                                           |
| -------------------------------------------- | ---------------------------------------------- |
| ![Home page](docs/screenshots/home.jpg)      | ![Shop page](docs/screenshots/shop.jpg)        |
| **Adopt**                                    | **Admin dashboard**                            |
| ![Adoption page](docs/screenshots/adopt.jpg) | ![Admin dashboard](docs/screenshots/admin.jpg) |

## Features

- Product search by name, category and description, with category filters and pages
- Pet listings filtered by type and location
- Cart with item selection, checkout, stock tracking and order cancellation
- Adoption requests, with the owner's contact shown only after approval
- In-app notifications for new orders, order updates, adoption requests and decisions
- Photo uploads, resized in the browser and cleaned up when replaced or removed

## Setup

1. `npm ci`
2. Create `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. In Supabase, open the SQL Editor and run `supabase/setup.sql`. Run it again after it changes.
   For Google login, turn on the Google provider under Authentication, and add `<site address>/login` to the redirect URLs. The button appears once it is on.
   For online payments, run `supabase/setup.sql` again, then add the settings for eSewa, Khalti or both where the site is hosted (and to `.env.local`). None of them may start with `NEXT_PUBLIC_`:

   ```
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ESEWA_PRODUCT_CODE=your-merchant-code
   ESEWA_SECRET_KEY=your-esewa-secret
   KHALTI_SECRET_KEY=your-khalti-live-secret-key
   ```

   Checkout offers each one once it is set up. Outside Vercel's production site, Khalti uses its free test site (keys from develop-admin.khalti.com). eSewa uses its test site when the code is `EPAYTEST`. The production site never accepts test payments. Refunds are made in the eSewa or Khalti merchant portal.
4. Sign up in the app, then make that account an admin in the SQL Editor:

   ```sql
   update profiles set role = 'Admin' where email = 'you@example.com';
   ```

5. `npm run dev`, then open http://localhost:3000. Add products from the admin pages.

## Checks

    npm run lint
    npm test
    npm run build

The tests load `supabase/setup.sql` into an in-process Postgres, so they need no Supabase project. GitHub Actions runs all three on pull requests and on pushes to `main`.

## Unused images

`npm run check-images` lists the files in `public/images` that no product or pet uses. Add `-- --delete` to remove them.
