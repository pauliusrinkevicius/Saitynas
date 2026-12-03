# Tyrimas

React + Vite frontend and Node.js, Express and PostgreSQL API for surveys,
multiple-choice questions, and answers. The API includes JWT authentication
and backend-enforced role/ownership authorization. Render deployment is
configured in [`render.yaml`](render.yaml); see
[`docs/deployment.md`](docs/deployment.md).

## Technologies and structure

- Node.js, Express, PostgreSQL (`pg` with parameterized SQL)
- `jsonwebtoken` with HS256, `bcryptjs` password hashing, and
  `express-rate-limit`
- Swagger UI/OpenAPI and a Postman collection

```text
database/
  schema.sql
  auth_migration.sql
  seed.sql
docs/
  deployment.md
src/
  config/db.js
  config/initializeDatabase.js
  controllers/
  middleware/
  routes/
  utils/token.js
  utils/validation.js
  app.js
  swagger.js
postman/Tyrimas.postman_collection.json
```

## Database model

```text
naudotojas 1:N apklausa 1:N klausimas 1:N atsakymas
naudotojas 1:N atsakymas
naudotojas 1:N refresh_token
```

- `naudotojas` stores a unique email, bcrypt password hash, and a checked
  `respondent`, `creator`, or `admin` role.
- `apklausa.kurejas_id` identifies the creator; the API sets this from the
  verified JWT, never from a client-supplied owner ID.
- `atsakymas.naudotojas_id` identifies the authenticated respondent/creator.
- `refresh_token` stores the refresh JWT's UUID `jti`, user, expiry and
  revocation time—not the raw refresh token.
- Deleting a survey still cascades to its questions and answers.

On application startup, `src/config/initializeDatabase.js` creates any
missing tables, applies `database/auth_migration.sql`, and runs the safe,
repeatable `database/seed.sql`. Database initialization is serialized with a
PostgreSQL advisory lock. It does not drop or truncate tables, and seed
inserts do not overwrite existing user passwords or survey data. For existing
pre-authentication data, back it up before first startup; the migration
preserves rows and associates legacy surveys/answers with the demo creator
and respondent. The repeatable demo seed fills ten Lithuanian-language
surveys with at least five questions each and 150 varied responses, including
when upgrading a database that already contains the earlier demo survey.

## Configuration and startup

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env`, set the PostgreSQL connection values, and
generate two different random secrets of at least 32 bytes. For example, run
this in Node.js twice and use each output for a different variable:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in the ignored local `.env`.
The server refuses to start if a secret is missing, shorter than 32 bytes, or
the two secrets match. `DATABASE_URL`, when provided, takes precedence over
the local `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`
settings. Optional `ADMIN_PASSWORD`, `DEMO_CREATOR_PASSWORD`, and
`DEMO_RESPONDENT_PASSWORD` configure demo accounts; if omitted, startup uses
random passwords that are not exposed or logged. Never commit `.env` or use
demo accounts for sensitive production data.

Start the API:

```bash
npm run dev
```

Or use `npm start`. The default port is `3000`.

## Authentication

The API uses stateless JWT access tokens for protected REST requests. Login
returns an access token that expires after 15 minutes and a refresh token
that expires after 7 days. Send the access token as:

```http
Authorization: Bearer <accessToken>
```

Refresh and logout take the refresh token in JSON request bodies. Refresh
token rotation revokes the old `jti` and registers a new one inside a database
transaction; a revoked or previously rotated token cannot be reused. Logout
marks its refresh token revoked. Passwords are hashed with bcrypt cost 12.
Passwords, password hashes, and raw tokens are not returned in API responses
or written to application logs.

JWT has three parts: **Header**, **Payload**, and **Signature**. The header
declares the token type and `HS256` algorithm. The access payload contains
`sub`, `userId`, `role`, `iat`, `exp`, and an access-token type claim; refresh
payloads contain `sub`, `userId`, `jti`, `iat`, `exp`, and a refresh-token
type claim. The payload is Base64URL encoded, **not encrypted**, so do not put
secrets or personal credentials in it. The HS256 signature detects payload
changes: changing a role invalidates the signature, and verification only
accepts HS256 and the expected issuer/token type. Keep both strong signing
secrets private and separate.

Refresh checks the JWT signature and expiry, verifies the stored `jti` is
present, unexpired and not revoked, then reloads the user's current role from
PostgreSQL before issuing new tokens. Database-stored `jti` values alone do
not enable a refresh without the signed token.

This lab sends refresh tokens in the request body to make Postman/API use
straightforward. A production browser app commonly stores refresh tokens in
`HttpOnly; Secure` cookies so JavaScript cannot directly read them. Cookies
also require deliberate CSRF and `SameSite` protections. The
`Authorization` header is convenient for REST clients and Postman; a cookie
can better limit refresh-token exposure to XSS token theft.

Registration permits only `respondent` and `creator`; an admin account is
created only when `ADMIN_PASSWORD` is configured. Demo emails are
`admin@example.com`, `creator1@example.com`, and
`respondent1@example.com`, `respondent2@example.com`, and
`respondent3@example.com`. In Render, their generated password environment
variables are available in the backend service settings.

## Authorization and ownership

- **Guest:** can read surveys and questions, but has no token role.
- **Respondent:** can read public surveys/questions, submit answers, and
  access or change only their own answers.
- **Creator:** has respondent access, can create surveys, and can manage
  questions/surveys only when the survey's database `kurejas_id` matches the
  verified JWT `userId`. A creator can read answers only for their own
  surveys and can change only their own submitted answers.
- **Admin:** can operate on all surveys, questions, and answers; ownership
  checks do not restrict the admin.

The API never trusts owner IDs or role changes from request bodies. Survey
ownership is checked in PostgreSQL; question ownership is checked through its
parent survey; answer ownership is checked through `naudotojas_id`. This
prevents one creator/respondent from changing another user's records even
when both users have the same role.

`401 Unauthorized` means no valid access/refresh credentials were provided;
`403 Forbidden` means the authenticated user lacks the role or ownership
permission. Authentication endpoints are limited to 20 requests per IP per
15 minutes to reduce password guessing and token abuse.

All SQL values, including emails and IDs, use PostgreSQL parameter
placeholders (`$1`, `$2`, ...); parameterized queries are the primary SQL
injection defense.

## API endpoints

Authentication:

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` | Public; respondent/creator only |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/refresh` | Public, refresh token in body |
| POST | `/api/auth/logout` | Public, refresh token in body |
| GET | `/api/auth/me` | Access JWT |

Survey, question and answer CRUD:

| Method | Path | Access |
|---|---|---|
| GET | `/api/apklausos` | Public |
| GET | `/api/apklausos/:id` | Public |
| POST | `/api/apklausos` | Creator/admin |
| PUT | `/api/apklausos/:id` | Owning creator/admin |
| DELETE | `/api/apklausos/:id` | Owning creator/admin |
| GET | `/api/apklausos/:apklausaId/klausimai` | Public |
| GET | `/api/apklausos/:apklausaId/klausimai/:id` | Public |
| POST | `/api/apklausos/:apklausaId/klausimai` | Owning creator/admin |
| PUT | `/api/apklausos/:apklausaId/klausimai/:id` | Owning creator/admin |
| DELETE | `/api/apklausos/:apklausaId/klausimai/:id` | Owning creator/admin |
| GET | `/api/klausimai/:klausimasId/atsakymai` | Own answers, owning creator, admin |
| GET | `/api/klausimai/:klausimasId/atsakymai/:id` | Own answer, owning creator, admin |
| POST | `/api/klausimai/:klausimasId/atsakymai` | Authenticated user |
| PUT | `/api/klausimai/:klausimasId/atsakymai/:id` | Answer owner/admin |
| DELETE | `/api/klausimai/:klausimasId/atsakymai/:id` | Answer owner/admin |
| GET | `/api/apklausos/:apklausaId/klausimai/:klausimasId/atsakymai` | Owning creator/admin |

The hierarchical endpoint checks that the question belongs to the URL's
survey. Answer endpoints do not reveal other respondents' individual
responses. Existing pagination, filters, hypermedia links, and CRUD status
codes are retained.

## HTTP status codes

- `200`: successful GET, login, refresh or PUT
- `201`: successful registration or resource creation
- `204`: successful delete/logout, no response body
- `400`: invalid path or query parameter
- `401`: missing, invalid, expired or revoked credentials
- `403`: authenticated but role/ownership is insufficient
- `404`: resource does not exist
- `409`: duplicate registration email
- `422`: invalid request body
- `429`: authentication rate limit exceeded
- `500`: unexpected server or database failure

## Swagger

The complete OpenAPI 3.0 specification is available in
[`api-spec.yaml`](api-spec.yaml). Swagger UI reads this same file, so the
interactive documentation and report specification stay in sync. The JSON
endpoint is parsed from that YAML file; its first server is selected for the
current local or Render environment, so Swagger UI's **Try it out** targets
the active API server.

- Local Swagger UI: [http://localhost:3000/api-docs](http://localhost:3000/api-docs)
- Local OpenAPI YAML: [http://localhost:3000/api-spec.yaml](http://localhost:3000/api-spec.yaml)
- Local OpenAPI JSON: [http://localhost:3000/api-spec.json](http://localhost:3000/api-spec.json)
- Published Swagger UI: [https://tyrimas-api.onrender.com/api-docs](https://tyrimas-api.onrender.com/api-docs)
- Published OpenAPI YAML: [https://tyrimas-api.onrender.com/api-spec.yaml](https://tyrimas-api.onrender.com/api-spec.yaml)
- Published OpenAPI JSON: [https://tyrimas-api.onrender.com/api-spec.json](https://tyrimas-api.onrender.com/api-spec.json)

Protected operations use Swagger's **Authorize** button with the access JWT;
Swagger UI adds the `Bearer` prefix.

## Postman

Import `postman/Tyrimas.postman_collection.json`. Set the `baseUrl` collection
variable if needed. The collection covers the original CRUD requests and the
authentication/security scenarios, stores login and rotated tokens in
collection variables, and sends protected requests using
`Authorization: Bearer {{accessToken}}`. The expired-access-token scenario
requires using a saved access token after its 15-minute expiry.
