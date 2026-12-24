# UpgradeAI — Website Growth Desk

UpgradeAI is a SaaS workspace for a website-improvement agency: discover businesses, audit public websites, qualify opportunities, prepare proposals and manage the sales pipeline.

## Included application features

- Supabase email/password authentication (sign up, sign in, sign out).
- Per-user cloud workspace snapshot storage protected by Supabase RLS.
- Local browser fallback when cloud login is not configured.
- Google Places business discovery by city, country and industry, with manual review and add-to-CRM.
- Prospect CRM with create/edit/delete, search, CSV export and sales stages.
- Google Lighthouse / PageSpeed website audit for mobile or desktop.
- Audit history, category scores and evidence-led opportunity summaries.
- Proposal drafting from audit results, editable fee/scope and print-to-PDF.
- Sales pipeline and JSON backup.
- Responsive mobile and desktop interface.

## 1. Deploy the website

The repository includes a GitHub Actions Pages workflow. Pushes to `main` deploy automatically. Open the repository's Actions tab to verify the latest run. The workflow is configured to initialise GitHub Pages; if GitHub requires it, visit Settings → Pages and select **GitHub Actions** as the build and deployment source.

## 2. Configure Supabase (existing Garage Operations project)

Use the existing Garage Operations project; do not create a new Supabase project for UpgradeAI.

1. Open the Supabase SQL Editor for Garage Operations.
2. Run the complete SQL in `supabase/upgradeai_schema.sql`.
3. In Supabase Authentication → URL Configuration, set the deployed GitHub Pages URL as the Site URL and add it to Redirect URLs.
4. In UpgradeAI, choose Connect your database and enter the project URL and the public anon/publishable key.
5. Create an account with email/password. If email confirmation is enabled, confirm the email, then sign in.
6. The app saves a per-user JSON workspace to `up_workspaces`. Row Level Security restricts each account to its own row.

Only the anon/publishable key belongs in the browser. Never put the Supabase service-role key in the website or GitHub repository. Existing local-only data can be exported from Settings before switching devices/accounts.

## 3. Enable live business discovery (Google Places)

The discovery UI uses the Google Places API (New) from a Supabase Edge Function. It does not scrape Google Maps pages.

Requirements:
- Enable Places API (New) and billing in Google Cloud.
- Create an API key restricted to Places API (New).
- Install Supabase CLI and log in from a computer or terminal.
- Link the existing Garage Operations project and set secrets:

```bash
supabase login
supabase link --project-ref ptluwoeogfkqavhspdjj
supabase secrets set GOOGLE_PLACES_API_KEY=YOUR_RESTRICTED_GOOGLE_PLACES_KEY
supabase functions deploy upgradeai-discovery
```

The function verifies the signed-in user's Supabase session. It returns up to 15 Places results; review each business listing and add it deliberately. Google Places billing and usage limits apply.

## 4. Website audits

The current browser audit calls Google's PageSpeed Insights API. Add a restricted PageSpeed Insights API key in Settings. Enable PageSpeed Insights API in Google Cloud and restrict the key to that API. Do not use an unrestricted key. For a stricter production deployment, set a server-side secret and deploy the optional `upgradeai-pagespeed` Edge Function; the static frontend currently calls the Google endpoint directly.

## 5. Data and commercial readiness

Cloud workspace snapshots, sign-in and discovery are implemented in code, but require the setup steps above and successful live testing in your own Supabase/Google accounts. No live third-party API key or account is bundled.

The current product is a strong first SaaS release foundation, not a guarantee of paying customers or a substitute for professional website-development delivery. Before selling subscriptions broadly, add subscription billing, team/organisation roles, audit quotas, server-side PageSpeed proxying, automated tests/monitoring and a privacy/terms page.

## Responsible prospecting

- Review every result and verify the website and contact details.
- Do not claim a Lighthouse score proves a business needs a redesign.
- Confirm project scope, pricing and timelines with the client.
- Respect opt-outs and comply with applicable UK GDPR/PECR, US CAN-SPAM and other marketing rules.
- No unsolicited bulk email sending is built into this app.
