# Rusty Rhino

This is a react frontend web application for the Rusty Rhino furniture business.

## Repository layout

- `/` – React client (Vite), deployed to Azure Static Web Apps (Free).
- `rusty-api/` – Spring Boot API, deployed to Azure Container Apps (scale to zero) from a GHCR image.
- `supabase/migrations/` – Postgres schema (and the `img` storage bucket); applied by CI with `supabase db push`.

## Local development

Copy `rusty-api/.env.local.example` to `rusty-api/.env.local`, fill it in, then run `./dev.sh`.

## Admin sign-in

Admins sign in with Google. Only the accounts listed in `ADMIN_EMAILS` are accepted; everyone else gets the public view.

1. In Google Cloud Console, configure the OAuth consent screen (External) and create an OAuth client of type **Web application**.
   Add these authorized JavaScript origins: the production site URL, `http://localhost:5173` and `http://localhost`. The client secret is not used.
2. Local: set `GOOGLE_CLIENT_ID` and `ADMIN_EMAILS` (comma-separated, no spaces) in `rusty-api/.env.local`.
3. Production: set the GitHub Actions variable `VITE_GOOGLE_CLIENT_ID` and the secret `ADMIN_EMAILS`.

To change who can sign in, update the `ADMIN_EMAILS` secret and re-run the latest `main` deployment. Removed accounts lose access once it finishes.

## Deployment

`.github/workflows/deploy.yml` tests both apps on PRs. On push to `main` it runs DB migrations, builds and deploys the API, then deploys the client.
One-time Azure setup: `rusty-api/deploy/setup-infrastructure.sh` (prints the required GitHub secrets/variables).
