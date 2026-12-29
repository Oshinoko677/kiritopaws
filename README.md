# KiritoPaws

Pet supply shop and pet adoption board built with Next.js and Supabase.

## Setup

1. `npm ci`
2. Create `.env.local`:

       NEXT_PUBLIC_SUPABASE_URL=your-project-url
       NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

3. In Supabase, open the SQL Editor and run `supabase/setup.sql`. Run it again after it changes.
4. Sign up in the app, then make that account an admin in the SQL Editor:

       update profiles set role = 'Admin' where email = 'you@example.com';

5. `npm run dev`, then open http://localhost:3000. Add products from the admin pages.
