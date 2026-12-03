# Render deployment

## Architecture

The root `render.yaml` Blueprint provisions three resources:

- `tyrimas-api`: Node.js/Express web service on Render's free plan in Frankfurt.
- `tyrimas-frontend`: free Render Static Site built from `frontend/`.
- `tyrimas-db`: free Render Postgres database in Frankfurt, restricted to
  internal connections.

The backend receives the database's internal `connectionString` as
`DATABASE_URL`. The Static Site receives the backend's `RENDER_EXTERNAL_URL`
as `VITE_API_BASE_URL` during its build. The backend allows the configured
frontend origin and localhost for local development. React Router routes
rewrite to `/index.html`, so refreshing a nested page works.

## Create and deploy the Blueprint

1. Make sure `render.yaml` and the application files have been pushed to the
   default branch of a GitHub repository.
2. Sign in to [Render](https://dashboard.render.com), choose **New → Blueprint**,
   and connect that repository.
3. Keep the Blueprint path as `render.yaml`, review that it creates the API,
   frontend, and database on free plans, then choose **Deploy Blueprint**.
4. Wait for the database and backend to become healthy and for the frontend
   build to finish. No API URL, JWT secret, or database credential needs to
   be entered manually.

Render generates separate JWT access/refresh secrets and demo account
passwords. To sign in to a demo account, open the backend service's
**Environment** settings and use the values of `ADMIN_PASSWORD`,
`DEMO_CREATOR_PASSWORD`, `DEMO_RESPONDENT_PASSWORD`,
`DEMO_RESPONDENT_2_PASSWORD`, and `DEMO_RESPONDENT_3_PASSWORD` with
`admin@example.com`, `creator1@example.com`, `respondent1@example.com`,
`respondent2@example.com`, and `respondent3@example.com` respectively. These
values remain in Render and are not stored in Git. The admin account is
created only when `ADMIN_PASSWORD` is present.

The configured CORS origin is
`https://tyrimas-frontend.onrender.com`, matching the Blueprint's Static Site
name. If Render requires a different site name because that name is already
in use in your workspace, update the backend `CORS_ORIGIN` environment value
to the site's actual `https://<site-name>.onrender.com` URL and redeploy the
backend.

## Database initialization and data preservation

When the backend starts, it serializes initialization with a PostgreSQL
advisory lock, creates missing tables, applies the authentication migration,
and inserts demo domain data only where needed. It also creates the demo
accounts with bcrypt password hashes. Existing accounts keep their existing
passwords, and existing surveys, questions, and answers are not deleted or
replaced. The initializer never uses `DROP TABLE` or `TRUNCATE`. It runs as
part of the application startup, not as a paid-only pre-deploy command.
The demonstration seed adds ten Lithuanian-language surveys with at least
five questions each and more than 100 varied answers across three demo
respondents. It adds missing survey/question/answer records in an existing
database as well as a fresh one.

## Check the deployment

- Frontend: `https://tyrimas-frontend.onrender.com`
- Backend health: `https://tyrimas-api.onrender.com/health`
- API: `https://tyrimas-api.onrender.com/`
- Swagger UI: `https://tyrimas-api.onrender.com/api-docs`
- Database connectivity: `https://tyrimas-api.onrender.com/api/test-db`

Free web services may take about a minute to wake after 15 minutes without
traffic. The first request can therefore be slow. The frontend build injects
the backend URL automatically, and the footer's API documentation link uses
that same configured URL.

## Logs and redeployment

- In the Render Dashboard, open a service and select **Logs** to view runtime
  output. Select a deploy to inspect its build/deploy logs and failures.
- With automatic deploys enabled, pushing a commit to the connected branch
  triggers the affected builds and deployments.
- To retry without a code change, open the service and choose **Manual
  Deploy → Deploy latest commit**. Redeploy the backend if backend code,
  database initialization, or CORS settings changed; redeploy the frontend
  if frontend code or its build-time environment changed.
- Database initialization is safe to run on every backend restart and
  redeployment; it does not clear stored application records.

## Free-plan limitations

Render's free plans are intended for testing and hobby projects, not
production workloads:

- Free web services spin down after 15 minutes without inbound traffic and
  need time to start again.
- Free Postgres has a 1 GB storage limit and expires 30 days after creation.
  After expiry it becomes inaccessible; there is a 14-day grace period to
  upgrade before Render deletes it and its data. Free Postgres does not
  include backups.
- Free services can restart or be temporarily unavailable, and are subject to
  monthly free instance-hour, bandwidth, and build-pipeline limits.

Export any data you need before the free database expires. Keeping the
database beyond its free period requires upgrading it; this Blueprint itself
does not select or create any paid resource.
