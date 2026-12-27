# Amos Tech Solutions

Marketing website and admin for **Amos Tech Solutions**.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, GSAP
- **Site copy, forms, admin sign-in:** Supabase (project `ATS`, ref `lxunsdgbgljukbciafhe`)
- **Services, blog, projects, events:** Contentful, read through a Supabase Edge Function

## Getting started

```bash
npm install
cp .env.example .env   # add the publishable key from Supabase > Settings > API Keys
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Local dev server (this computer only) |
| `npm test` | Unit tests |
| `npm run build` | Type check and production build |
| `npm run preview` | Serve the production build |

## Secrets

Anything prefixed `VITE_` is public: it is compiled into the site. The Contentful token is a secret of the
Edge Functions. Put the values in `supabase/functions/.env` (gitignored, see `.env.example` beside it), then run:

```bash
npx supabase@3.8.0 login
npx supabase@3.8.0 secrets set --env-file supabase/functions/.env --remote=lxunsdgbgljukbciafhe
```

Until these are set, services, blog, projects and events show "This content could not be loaded."

## Admin access

The admin is at `/admin` and is not linked from the site. To add an administrator:

1. In the Supabase dashboard, open **Authentication > Users > Add user** and create the account.
2. Open the **SQL editor** and run, with that email address:

```sql
insert into private.admins (user_id)
select id from auth.users where email = 'you@example.com';
```

To remove one: `delete from private.admins where user_id = (select id from auth.users where email = '...');`

Also turn off **Authentication > Sign In / Providers > Allow new users to sign up**. An account without a row in
`private.admins` can do nothing, but there is no reason to accept sign-ups.

Sessions end when the tab closes, or after 3 minutes without activity.

## Password reset and emails

"Forgot password?" on `/admin` calls the `request-password-reset` function, which emails a link only to addresses in
`private.admins`. Everyone sees the same reply, so it does not reveal who the admins are.

Set up once in the Supabase dashboard:

1. **Authentication > URL Configuration**: set **Site URL** to the live address (`http://localhost:5173` until then) and
   add these **Redirect URLs**: `http://localhost:5173/admin/reset-password` and
   `https://your-domain/admin/reset-password`. Avoid wildcards.
2. **Authentication > Emails > SMTP Settings**: connect an email sender. The built-in one is for testing only, and
   newer free-plan projects cannot change templates while using it.
3. **Authentication > Emails**: paste in the templates. Turn off link tracking at your email provider.

| File in `supabase/templates` | Supabase template | Subject |
| --- | --- | --- |
| `reset-password.html` | Reset password | Reset your Amos Tech Solutions password |
| `invite.html` | Invite user | You have been invited to manage the Amos Tech Solutions website |
| `password-changed.html` | Password changed (turn this notification on) | Your Amos Tech Solutions password was changed |

Reset works with Supabase's default email too. When inviting someone, add them to `private.admins` before they open
the link.

## Where content lives

| Area | Edited in |
| --- | --- |
| Menu, footer, announcement bar, contact details, social links | Admin > Menu, footer and contact |
| Headings, copy, buttons and calls to action on every page | Admin > that page |
| Services, blog posts, projects, events | Contentful |
| Contact and quote submissions | Admin > Messages |

`src/content/defaults.ts` defines every editable field and its starting text. The admin editor is generated from it,
so a new field added there is editable straight away. Saved edits (table `pages`) override the defaults.

## Security model

- Row level security decides access. The browser only holds the publishable key.
- Visitors can read `pages` and nothing else. Only users listed in `private.admins` can edit pages or read messages.
- Forms post to the `submit-form` function, which validates input, traps bots, and allows 5 submissions per
  10 minutes per visitor and 200 per hour in total. Visitors have no direct write access to any table.
- The build adds a Content-Security-Policy. If you use a new image host, add it in `vite.config.ts`.
- `vercel.json` adds the headers a page cannot set for itself, and serves `index.html` for every route.

## Deploying to Vercel

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` under **Settings > Environment Variables**, then deploy. The
build stops if the URL is missing. Afterwards, add the live address in Supabase (see Password reset and emails).

## Backend changes

Migrations are in `supabase/migrations` and functions in `supabase/functions`. The deployed versions match these files.
