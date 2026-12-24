# UpgradeAI

UpgradeAI is a website-prospecting and sales workspace for a small web-design agency.

## Current build

- Prospect CRM with create, edit, delete, search, CSV export and sales stages.
- Business directory shortcuts for Google Maps searches. Search results are external and must be reviewed and saved by a person; no scraping or verified-lead claims.
- Website audits through Google's PageSpeed Insights / Lighthouse API (mobile or desktop; performance, accessibility, best practices and SEO categories).
- Saved audit history, evidence/opportunity summaries and report view.
- Proposal editor with audit context, editable scope/price, print-to-PDF.
- Sales pipeline and local JSON backup.
- Responsive layout for mobile and desktop.

## Deploy

This is a static application. Enable GitHub Pages in repository Settings → Pages → Deploy from a branch → main → /(root). Then open the Pages URL.

## Audit API setup

1. In Google Cloud Console create/select a project.
2. Enable the PageSpeed Insights API.
3. Create an API key and restrict it to PageSpeed Insights API; apply sensible quotas.
4. In UpgradeAI → Connections & settings, enter the key.
5. Run an audit using a public http/https website. Reports are lab measurements and can vary.

Without a key, the public endpoint may work under low quota, but is not guaranteed.

## Existing Supabase project

The SQL file `supabase/upgradeai_schema.sql` is designed for the existing Garage Operations project. Run it in Supabase SQL Editor. It creates isolated `up_` tables, user_id ownership, RLS and authenticated grants.

Important: this first deployed build deliberately does **not** claim cloud sync or authentication is active. The settings page can hold project details locally, but Supabase Auth/CRUD synchronization must be implemented and verified before multi-user or multi-device production use. Never place a service-role key in browser code.

## Data

Current workspace data is stored in the browser's localStorage. Use Settings → Download workspace backup regularly. Clearing browser storage can remove this data.

## Responsible prospecting

- Manually review directory listings and website findings.
- Do not claim that a score proves a business needs a redesign.
- Confirm recommendations, scope, prices and timelines with the client.
- Use public contact details only where there is a lawful basis; comply with UK GDPR/PECR, US CAN-SPAM and other applicable rules.
- Do not send bulk unsolicited email or ignore opt-outs.
