# Equinox Dashboard

Admin dashboard for monitoring voucher partners: stock, claims, redemptions and health alerts.

Built on `frontend-template`: same folder structure, rules, API layer and Redux setup.

**Stack:** React · TypeScript · Vite · Tailwind + shadcn/ui · Redux + Redux-Saga + redux-persist · React Router · Axios · Express (server)

## Getting started

```bash
npm install
cp .env.example .env   # set DRACO_* and EQUINOX_* (server only)
npm run dev            # server + Vite together; open http://localhost:5173 and sign in with Draco
```

| Command             | What it does                                           |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Start the server (port 8000) and Vite (port 5173)      |
| `npm run build`     | Production build                                       |
| `npm start`         | Run the built app on the server, http://localhost:8000 |
| `npm run lint`      | Check code style (`lint:fix` to fix)                   |
| `npm run typecheck` | Check types                                            |
| `npm run test`      | Run the tests                                          |

There is no sample data. Every screen reads from the Equinox private API through this app's
server, so the server and a Draco sign-in are required.

---

## The rules

The same as `frontend-template`:

1. **Every page is a container + a component.**
    - The **container** (`src/containers/`) holds the logic: state, Redux, handlers.
    - The **component** (`src/components/`) only renders what it gets through props.
    - ESLint stops you from using `useState`, `useEffect`, Redux, hooks or the API in a component.
      `import type` is allowed, so components can use the domain types they render.
    - Small widgets with their own state (searchable select, "updated X ago", change log, page
      header) are containers in `src/containers/shared/` that render a component.
    - `src/components/ui/` holds shadcn/ui primitives and is exempt from this rule.
2. **API calls only happen in sagas.** A container dispatches an action, never calls the API.
3. **Reducers only store data.** No API calls or side effects in a reducer.
4. **No `any`.** Type it, or use `unknown` and check it.
5. **Endpoints live in `src/api/endpoints/`.** Never write a URL inside a saga.
6. **Env variables are read through `ENV`** (`src/config/Env.ts`), not `import.meta.env`.

---

## Folder structure

```
server/              Express: Draco login, /api proxy to Equinox, serves dist/
src/
├── analytics/       Google Tag Manager (off unless VITE_GTM_ID is set)
├── api/
│   ├── Api.config.ts      the axios instance, setOnUnauthorized
│   ├── Api.handler.ts     apiGet / apiPost / apiPut / apiPatch / apiDelete + ApiError
│   ├── endpoints/         one file per area (Auth, Partner, Campaign, Customer, Dashboard)
│   ├── Equinox.type.ts    raw Equinox response shapes
│   └── Equinox.mapper.ts  Equinox shapes -> dashboard types
├── components/      render-only UI
│   ├── layout/          sidebar + page wrapper
│   ├── routes/          one folder per page
│   ├── shared/          reusable pieces (KpiCard, Panel, dialogs, charts, …)
│   └── ui/              shadcn/ui primitives
├── config/Env.ts    all env variables
├── containers/      logic for each page
│   ├── layout/          loads partners, theme, mobile nav
│   ├── routes/          one folder per page + ProtectedRoute (Draco session)
│   └── shared/          app-level helpers + stateful widgets
├── hooks/           useAppDispatch, useAppSelector, useIssues, useListFilter, …
├── redux/
│   ├── actions/ reducers/ sagas/ types/   one file each per domain
│   ├── LegacyStorage.ts   one-time move of pre-redux-persist localStorage keys
│   └── store.ts
├── utils/           Health rules, CSV reports, formatting, tenant branding, Navigator
├── App.tsx          all routes
└── main.tsx         app entry
```

---

## Sign-in (Draco)

Equinox has no token in the browser. The **server** handles sign-in with `draco-auth` and keeps
the session in a cookie:

- `ProtectedRoute` asks `GET /api/auth/me` who is signed in, and shows the loader until it knows.
- Every endpoint is `auth: true`. When one returns **401**, `main.tsx` sends the user to Draco
  login and back to the same page afterwards.
- `setTokenGetter` from the template is left unused: there is no token to send.

---

## Making API calls

**1. Add the endpoint** in `src/api/endpoints/`. Paths are routes of **this app's server**
(`server/routes.js`), which forwards them to Equinox with credentials that never reach the browser:

```ts
export const CAMPAIGN_ENDPOINTS = {
	LIST: (partnerRef: string): Endpoint => ({
		path: `/partners/${enc(partnerRef)}/campaigns`,
		auth: true,
	}),
}
```

**2. Add the server route** in `server/routes.js` if it doesn't exist yet. Partner-scoped
routes go on the `partner` router, which checks the tenant partner. Send bodies through
`bodyFor(req)`, so the partner in the body always matches the URL.

**3. Call it from a saga** and map the response:

```ts
const response: EquinoxCampaignsResponse = yield call(
	apiGet<EquinoxCampaignsResponse>,
	CAMPAIGN_ENDPOINTS.LIST(partnerRef)
)
const campaigns = (response.campaigns ?? []).map(EquinoxMapper.toCampaign)
```

**Errors:** every failed call throws an `ApiError`. Equinox's `{ response: { status, message } }`
is read for the message, including the calls that answer 200 with an error in the body. Use
`errorMessage(error, fallback)` in the saga's `catch`.

---

## Saved between visits (redux-persist)

`PERSISTED_SLICES` in `redux/reducers/Root.reducer.ts` decides what is saved in localStorage:

| Slice       | What it holds                                       |
| ----------- | --------------------------------------------------- |
| `theme`     | light / dark                                        |
| `settings`  | health thresholds and poll interval (Settings page) |
| `alerts`    | acknowledged alert ids                              |
| `changeLog` | changes made from this browser (newest 200)         |
| `content`   | the Content page canvas                             |

`auth` is not saved: the Draco session cookie decides who is signed in. When saved settings are
loaded, `mergeDefaultSettings` fills in any threshold added since they were saved.

`redux/LegacyStorage.ts` moves the old `equinox_*` localStorage keys into redux-persist the
first time an admin opens this version. Delete it once everyone has.

---

## Health rules

Issues are worked out in the browser (`src/utils/Health.ts`) from each active voucher and the
thresholds on the Settings page: low stock, data integrity (negative live count), success rate,
campaign ending soon, stalled claims, high expiry rate and projected stock-out. Failed automatic
provisions come from the API and are reported for every voucher, including ended vouchers and
inactive partners.

---

## Server routes → Equinox private API

| Dashboard feature          | Server route → Equinox                                                                                                                                                                 |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Session                    | `GET /api/auth/me` (Draco user)                                                                                                                                                        |
| Partners                   | `GET /api/partner-bundles` and `GET /api/partners/:p/bundle` → `/partners`, `/partners/:p`, `/rewards/partners/:p/types/:type` per voucher, `/rewards/partners/:p/autoProvisionErrors` |
| Partner settings           | `PUT /api/partners/:p` → `/partners/:p` (sends the current name and currency back, plus the reminders, commerce, services, USSD and terms properties)                                  |
| Stock report               | `GET /api/partners/:p/reports/allocation-stock` → `/reports/partners/:p/allocationStock?onlyActiveAllocations=true`, downloaded as CSV from the Vouchers tab                           |
| Templates                  | `POST /api/partners/:p/templates`, `PUT / DELETE /api/partners/:p/templates/:t` → same paths                                                                                           |
| Create voucher             | `GET /api/partners/:p/type-groups/:g/new-type` → `/rewards/partners/:p/type-groups/:g/types/new`, then `POST /api/partners/:p/types` → `/rewards/partners/:p/types`                    |
| Allocations / stock top-up | `POST /api/partners/:p/allocations` → `/rewards/partners/:p/allocations` (a top-up adds an allocation that runs until the voucher ends)                                                |
| Campaigns                  | `GET / POST /api/partners/:p/campaigns`, `GET / PUT / DELETE /api/partners/:p/campaigns/:c` → same paths                                                                               |
| Customer rewards           | `GET /api/partners/:p/users/:msisdn/rewards` → `/users/:msisdn/partners/:p/rewards`                                                                                                    |
| Dashboard activity         | `GET /api/metrics/rewards?partners=a,b` → `/metrics/partners/:p/rewards` per partner, bucketed in the browser                                                                          |

**Not available yet:** creating or deleting partners, expiring vouchers, changing voucher dates,
awarding rewards and resending SMSes. The private API has no routes for these (awarding and
resending exist only on the partner API, which needs each partner's own credentials). The
dashboard shows "… is not available on the Equinox API yet" for them.

---

## Single-partner (tenant) mode

Set `FILTER_PARTNER` on the server: it then only lists that partner and rejects requests for any
other. `VITE_FILTER_PARTNER` additionally filters the partner list in the browser. Branding
(ViaMedia or MTN logo, favicon and title) follows the hostname, or `VITE_TENANT` at build time.

---

## Deploying

`Dockerfile` builds the app and runs `server/index.js` on port 8000. Draco and Equinox credentials
are read from the container's environment at runtime (see `.env.example`). `VITE_TENANT` and
`VITE_GTM_ID` are Docker build args.
