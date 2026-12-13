# Shimaa Mahmoud - Portfolio

Plain HTML, CSS and vanilla JS. Open `index.html`, or run `python3 -m http.server`.

## 1. Replace your files
- Photo: `assets/images/profile.jpg` (an "SM" placeholder shows until then)
- CV: `assets/cv/Shimaa-Mahmoud-CV.pdf` (currently a placeholder PDF; overwrite it)
- LinkedIn: in `index.html` set the `href` of `id="liLink"` to your profile URL.

## 2. Activate public testimonials (Supabase, free)
Without credentials the site runs in demo mode (feedback is saved only in the visitor's own browser).
1. Create a project at supabase.com and run the SQL below in the SQL Editor.
2. Settings > API: copy the Project URL and the anon/public key into `js/testimonials.js`.
   Never put the service_role key in frontend code.
3. Moderate: Table Editor > `testimonials` > change `status` from `pending` to `approved`.

```sql
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' and char_length(email) <= 120),
  message text not null check (char_length(message) between 10 and 600),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
alter table public.testimonials enable row level security;
create policy "insert pending" on public.testimonials for insert to anon with check (status = 'pending');
create policy "read approved" on public.testimonials for select to anon using (status = 'approved');
```
The CHECK constraints are the database-side validation. The site also strips tags and escapes all text on display.
Emails are collected but the site never requests the email column; to hide it fully from the API, also run:
`revoke select (email) on public.testimonials from anon;` (test an insert afterwards).

## 3. Contact form
It opens the visitor's email app with the message filled in and does not claim delivery.
For direct sending, connect Formspree or EmailJS in the `contactForm` handler of `js/script.js`.

## 4. Edit content
Text lives in `js/translations.js` (English and Arabic). To add a project, copy the `<article class="project">` block in `index.html` and set `data-cat` to `ml`, `dl` or `da`.
