# Pocket Story – Registration Website

Files: index.html (landing) · register.html (registration form) · admin.html (admin only) · transitions.js (page transition curtain)
form-config.js (all questions/flow) · transitions.js (page transition effect) · supabase-config.js (your keys) · setup.sql (database) · ps.css · logo.png

## Setup (about 10 minutes)
1. Create a free project at https://supabase.com
2. Supabase > SQL Editor: open setup.sql, replace YOUR_ADMIN_EMAIL@example.com with your email, click Run.
3. Supabase > Authentication > Users > Add user: same email + a strong password (tick "Auto confirm").
   Then Authentication > Sign In / Providers > turn OFF "Allow new users to sign up".
4. Supabase > Project Settings > API: copy Project URL + anon public key into supabase-config.js.
   (Never use the service_role key.)
5. Upload ALL files to any static hosting (Netlify, Vercel, GitHub Pages, cPanel...).
6. Open /admin.html and log in.

Until step 4 is done the site runs in DEMO mode (data stays inside the browser only).

## Adding questions (tomorrow)
Open form-config.js. Put new questions in the "domestic" or "international" chapter.
Answers go to the `answers` JSON column, so NO database change is needed, and admin.html /
exports pick up the new columns automatically.

## Security notes
- Visitors can only INSERT. Only the admin email in the `admins` table can read/delete (Row Level Security).
- The anon key is public by design; the policies protect the data.
- admin.html is not linked anywhere; it is protected by login, not by its URL.
