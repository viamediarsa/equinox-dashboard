# Equinox

Admin dashboard for monitoring voucher partners: stock, claims, redemptions and health alerts.

Built with the same stack and structure as `cellc-frontend`: React 19, Vite, TypeScript,
Tailwind 4 + shadcn/ui, Redux + Redux-Saga, axios and React Router.

## Getting started

```bash
npm install
npm run dev
```

With `VITE_HTTP` empty, Equinox runs on built-in sample data served by
`src/api/Sample.adapter.ts`, so every screen works offline without signing in.

## Structure

| Folder | What lives there |
| --- | --- |
| `server` | Express server: Draco login, `/api` proxy to Equinox, serves `dist/` |
| `src/api` | axios client, endpoint map, request handlers and the sample-data adapter |
| `src/redux` | actions, reducers, sagas and types per domain, plus browser storage helpers |
| `src/containers/routes` | route containers: state, effects and handlers (`*.container.tsx`) plus pure helpers (`*.helper.ts`) |
| `src/components/routes` | presentational route components (`*.component.tsx`) fed by their container |
| `src/components/shared` | reusable presentational components |
| `src/components/ui` | shadcn/ui primitives |
| `src/utils` | formatting (`Utils`), partner/voucher health rules (`Health`) and CSV reports (`Reports`) |

## Health rules

Issues are derived client-side in `src/utils/Health.ts` from each active voucher and the
thresholds on the Settings page: low stock, data integrity (negative live count), success
rate, campaign ending soon, stalled claims, high expiry rate and projected stock-out. Failed
automatic provisions come from the API and are reported for every voucher, including ended
vouchers and inactive partners.

## Server, Draco login and the live API

`server/` is a small Express app that replaces the legacy `equinox-frontend` server:

- **Draco login** via `draco-auth`. Every page needs a Draco session (`/draco-login`,
  `/draco-logout`, `/logout`), and `/api/*` answers 401 without one. The SPA then sends the user
  to Draco login (`src/api/Api.config.ts`) and shows the signed-in user from `GET /api/auth/me`.
- **API proxy** at `/api/*`, which forwards to the Equinox private and partner APIs with
  credentials that never reach the browser (`server/routes.js`).
- **Serves the built SPA** from `dist/`.

```bash
cp .env-example .env   # VITE_HTTP=/api, plus DRACO_* and EQUINOX_* (legacy VITE_PRIVATE_* names also work)
npm run dev            # server + Vite together; open http://localhost:5173 and sign in with Draco
npm run build && npm start   # production-style, http://localhost:8000
```

With `VITE_HTTP` empty the app runs on sample data with no server and no sign-in. When
`VITE_HTTP` is set, it can't be changed from the Settings page, and nothing renders until the
Draco session is confirmed.

Set `FILTER_PARTNER` for a single-partner (tenant) deployment. The server then only lists that
partner and rejects requests for any other. Branding (ViaMedia or MTN logo, favicon and title)
follows the hostname as on the legacy site, or `VITE_TENANT` at build time.

`src/api/services/*.service.ts` call these routes (`EQUINOX_ENDPOINTS` in
`src/api/Endpoints.ts`), and `src/api/Equinox.mapper.ts` turns the raw responses
(`src/api/Equinox.type.ts`) into the dashboard types.

| Dashboard feature | Server route → Equinox |
| --- | --- |
| Session | `GET /api/auth/me` (Draco user) |
| Partners | `GET /api/partners` → private `/partners`; `GET /api/partners/:p` → `/partners/:p`; `GET /api/partners/:p/types/:type` → `/rewards/partners/:p/types/:type` per voucher |
| Partner settings | `PUT /api/partners/:p` → `/partners/:p` (sends the current name and currency back, plus the reminders, commerce, services, USSD and terms properties) |
| Provisioning alerts | `GET /api/partners/:p/provision-errors` → `/rewards/partners/:p/autoProvisionErrors`, counted per voucher |
| Stock report | `GET /api/partners/:p/reports/allocation-stock` → `/reports/partners/:p/allocationStock?onlyActiveAllocations=true`, downloaded as CSV from the Vouchers tab |
| Templates | `POST /api/partners/:p/templates`, `PUT / DELETE /api/partners/:p/templates/:t` → same paths |
| Create voucher | `GET /api/partners/:p/type-groups/:g/new-type` → `/rewards/partners/:p/type-groups/:g/types/new`, then `POST /api/partners/:p/types` → `/rewards/partners/:p/types` |
| Allocations / stock top-up | `POST /api/partners/:p/allocations` → `/rewards/partners/:p/allocations` (a top-up adds an allocation that runs until the voucher ends) |
| Campaigns | `GET / POST /api/partners/:p/campaigns`, `PUT / DELETE /api/partners/:p/campaigns/:c` → same paths |
| Customer rewards | `GET /api/partners/:p/users/:msisdn/rewards` → `/users/:msisdn/partners/:p/rewards`; `POST /api/users/:msisdn/rewards` and `.../:ref/resend-claimed-sms` → partner API |
| Dashboard activity | `GET /api/partners/:p/metrics/rewards` → `/metrics/partners/:p/rewards`, bucketed client-side. Recent events come from each voucher's last claim/redeem time |

Not available yet: creating or deleting partners, expiring vouchers and changing voucher
dates. In live mode they show a "not available on the Equinox API yet"
error. Awarding rewards and resending SMSes go through the partner API, whose credentials
belong to one partner, so they act for that partner.

## Sample API

| Method | Path | Response |
| --- | --- | --- |
| GET | `/partners` | `{ success, partners: Partner[] }` |
| POST | `/partners` | `{ success, partner }` |
| GET / DELETE | `/partners/:ref` | `{ success, partner }` / `{ success }` |
| PUT | `/partners/:ref/settings` | `{ success, partner }` |
| POST | `/partners/:ref/templates` | `{ success, partner }` |
| PUT / DELETE | `/partners/:ref/templates/:templateRef` | `{ success, partner }` |
| POST | `/partners/:ref/vouchers` | `{ success, partner }` (create voucher type) |
| POST | `/partners/:ref/vouchers/:voucher/expire` | `{ success, partner }` |
| PUT | `/partners/:ref/vouchers/:voucher/dates` | `{ success, partner }` |
| POST | `/partners/:ref/vouchers/:voucher/stock` | `{ success, partner }` |
| POST | `/partners/:ref/vouchers/:voucher/allocations` | `{ success, partner }` |
| GET / POST | `/partners/:ref/campaigns` | `{ success, campaigns }` |
| PUT / DELETE | `/partners/:ref/campaigns/:campaignRef` | `{ success, campaigns }` |
| GET | `/users/:msisdn/rewards?partner=ref` | `{ success, rewards }` |
| POST | `/users/:msisdn/rewards` | `{ success }` (`{ type, partner, channel }`) |
| POST | `/users/:msisdn/rewards/:rewardRef/resend-claimed-sms` | `{ success }` |
| GET | `/dashboard/activity?interval=5m&buckets=24` | `{ success, activity, recent }` |

Types for every payload are in `src/redux/types`.

## Single-partner (tenant) mode

Set `FILTER_PARTNER` on the server (see above). `VITE_FILTER_PARTNER` still filters the sample
data in sample mode.
