# Overseas Travel Assistance

A Next.js travel catalogue and admin dashboard for trekking, pilgrimage, and holiday packages. Public tour content and images are stored in the repository; the website does not use a database. Admin changes are committed to GitHub, then published by the connected Vercel deployment.

## Features

- Searchable tour catalogue with individual package pages, an auto/manual homepage carousel, and WhatsApp enquiry links.
- English, Hindi, Nepali, Spanish, French, German, Japanese, and Russian interface options.
- Optional package prices entered in NPR, with approximate daily exchange-rate display in INR, NPR, USD, EUR, or GBP.
- Password-protected admin dashboard to create, edit, publish, and delete tours.
- Image uploads saved under `public/images/`.
- Central business details in `src/data/site.ts`.
- Tour content in `src/data/tours.json`.
- No database, file-storage service, or customer inquiry storage. Contact forms open WhatsApp with a pre-filled message; the visitor must send it.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET`.
3. Run `npm run dev`, then open `http://localhost:3000`.

In development, the admin reads and writes `src/data/tours.json` and `public/images/tours/` directly on your laptop. No GitHub token is needed for local tour editing. Currency conversion for a non-NPR selection needs an internet connection to retrieve daily rates; when rates are unavailable, prices remain in NPR. Local tour edits change your working tree; use a separate Git branch if you want to keep experiments separate.

The public catalogue can also be previewed without admin credentials. To test the deployed GitHub-backed workflow locally, set the GitHub variables below as well.

## Required environment settings

Set the admin credentials in `.env.local` for local development. Set the required admin and GitHub variables in **Vercel → Project → Settings → Environment Variables** for deployment. Do not commit `.env.local`, passwords, session secrets, or GitHub tokens.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Optional. Public canonical origin, such as `https://example.com`; set this for your custom domain. If omitted on Vercel, the production project URL is used. |
| `ADMIN_EMAIL` | The single administrator email allowed to sign in. |
| `ADMIN_PASSWORD` | Private admin password; use a unique password with at least 12 characters. |
| `ADMIN_SESSION_SECRET` | Random signing secret of at least 32 characters for secure admin sessions. |
| `GITHUB_TOKEN` | **Production:** fine-grained GitHub token with **Contents: Read and write** permission for this repository only. |
| `GITHUB_REPOSITORY` | **Production:** repository in `owner/repository` format. |
| `GITHUB_BRANCH` | **Production:** branch where admin edits should be committed (for example, `main`). |

Use the included `.env.example` as a template. Generate a strong session secret with a password manager or a cryptographically secure random generator. Keep the GitHub token private and rotate it if it is exposed.

The configured branch must accept direct content commits from the token. Connect that branch to the Vercel project and enable automatic deployments. If branch rules require pull requests, admin saves will be rejected until the workflow is adjusted.

The admin login requires both the configured email and password. For a public production deployment, also configure a Vercel Firewall rate limit for `/login` where available; environment-based credentials do not provide automated-attempt throttling by themselves.

## Search visibility and social previews

The public pages include canonical URLs, page-specific search and social metadata, a compressed Open Graph image, and a sitemap at `/sitemap.xml`. The sitemap includes published tour pages only; admin routes are excluded from indexing. Set `NEXT_PUBLIC_SITE_URL` to your chosen public domain in Vercel before deploying so canonical and sitemap URLs use that domain.

After launch, verify the site with Google Search Console and Bing Webmaster Tools, then submit `https://your-domain.example/sitemap.xml` and monitor indexing. SEO metadata and structured business information help search engines understand the site but cannot guarantee a particular ranking; useful content, links, reputation, and ongoing updates also matter.

## Managing content

### Tours

Use **`/login`** to open the admin dashboard. Adding, editing, publishing, or deleting a tour commits changes to `src/data/tours.json` on the configured GitHub branch. Upload a thumbnail and save the tour: the server validates and compresses it to WebP, then stores it under `public/images/tours/` in the same commit as the tour. Existing thumbnails are retained when editing unless a replacement is uploaded. Deleting a tour also removes its app-managed thumbnail unless another tour still uses it. Vercel builds the new deployment from each commit; the public website updates when that deployment is ready. Draft tours are hidden from public pages.

The admin upload accepts JPG, PNG, and WebP files up to 4 MB and outputs thumbnails at up to 1200×900. The optional package price is entered in NPR. Leave it blank to display a request-current-price message; converted values are approximate estimates based on daily rates and must be confirmed by the team. Tour titles and descriptions are shown as entered and are not automatically translated.

The language selector translates the main navigation, home hero and tour carousel, tour catalogue, tour details, and contact flow. The selected language and currency are saved in the visitor's browser, so public pages remain statically prerendered. Other descriptive copy and admin-authored tour titles/descriptions remain in their original language.

Non-NPR estimates use daily rates from `open.er-api.com`; no form fields or personal data are sent to the rate service. The visitor's browser requests rate data directly. Rates are cached in the browser until the provider's next update time. Converted package amounts are estimates, not booking quotes.

### Business contact details

Edit `src/data/site.ts` to update the business name, phone numbers, WhatsApp number, email, address, registration details, navigation, or description. Commit and deploy the change. Phone numbers use international format; `whatsappNumber` should contain digits only, including the country code.

### WhatsApp inquiries

Tour, service, and contact enquiries open WhatsApp with a message pre-filled. Phone numbers and email are displayed as business details; all clickable enquiry actions use WhatsApp. The site does not store or send form data to a database. Visitors must press **Send** in WhatsApp to submit their message.

## Verification

Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before deployment.
