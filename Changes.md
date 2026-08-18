# Project Changes & Debugging Log

## 1. MVP Identification

The Community Tool Library exists to help neighbors share infrequently used tools. The minimum viable product is therefore intentionally small and focused:

1. A user can add a tool with a name and description.
2. A user can view the tools that are stored in the database.
3. A user can borrow an available tool and return a borrowed tool.
4. The frontend reflects the persisted backend state after each action.

Ratings, reviews, images, categories, badges, and other possible extensions are outside the MVP. They should not be added until the core create, read, borrow, and return flow is reliable.

## 2. Bug Fixes

### Bug 1: Tool creation was not persisted

- **Symptom:** The interface reported that a tool was listed successfully, but the record disappeared after a refresh.
- **Cause:** `server/routes/tools.js` constructed a mock object using `Date.now()` and returned it without calling Prisma. The database was never changed.
- **Fix:** The `POST /api/tools` route now validates the name and description, calls `prisma.tool.create()`, and returns the newly persisted record. Invalid input receives a `400` response and database failures receive a `500` response.

### Bug 2: The tools fetch effect ran after every render

- **Symptom:** The frontend repeatedly requested `GET /api/tools`, causing unnecessary network traffic and repeated loading state updates.
- **Cause:** The `useEffect` in `client/src/App.jsx` did not have a dependency array. Because `fetchTools()` updates state, every request caused another render and another request.
- **Fix:** `fetchTools` is memoized with `useCallback`, and the effect depends on that stable function. The initial fetch now runs once for the component lifecycle rather than recursively after every render.

### Bug 3: Tool updates mutated React state directly

- **Symptom:** Borrow and return actions could succeed on the server while the card displayed stale availability information.
- **Cause:** `handleToolUpdate` changed an item inside the existing `tools` array and did not call `setTools`. React was not given a new array reference to render.
- **Fix:** The handler now uses the functional form of `setTools` and returns a new array from `map`, replacing only the matching tool with the record returned by the backend.

### Bug 4: The borrow/return request used the wrong endpoint

- **Symptom:** Clicking Borrow or Return returned a `404` response from the backend.
- **Cause:** `client/src/components/ToolCard.jsx` called `/api/tool/:id`, while the backend route is `/api/tools/:id`.
- **Fix:** The client now calls the plural `/api/tools/:id` endpoint and sends the desired `isAvailable` value explicitly.

### Bug 5: The frontend ignored the updated database record

- **Symptom:** The PATCH request could succeed, but the UI continued to show the old status.
- **Cause:** After receiving the updated record, `ToolCard` created a local object whose `isAvailable` value was copied from the old tool. The value never changed.
- **Fix:** The component now passes the exact JSON record returned by the backend to `onUpdate`. This keeps the UI synchronized with the database rather than duplicating server-side state logic.

### Bug 6: List items did not have stable database keys

- **Symptom:** React could not reliably associate a rendered card with its persisted tool record after updates.
- **Cause:** `ToolList` used `tool.index`, but tools do not have an `index` property. The database identifier is `tool.id`.
- **Fix:** Each `ToolCard` now uses `tool.id` as its React key.

## 3. Improvements

The frontend now supports `VITE_API_URL`, allowing the same build to call the local Vite proxy during development or a deployed backend in production. Form submissions and tool updates check HTTP response status and show actionable errors rather than treating non-2xx responses as success.

The backend now supports a platform-provided `PORT`, exposes `GET /health` for deployment monitoring, orders tools by ascending database ID, validates tool IDs, and logs server-side failures without exposing raw database errors to end users. Graceful shutdown disconnects Prisma when the process receives `SIGINT` or `SIGTERM`.

The implementation deliberately preserves the existing React, Express, and Prisma structure. It focuses on restoring the MVP rather than adding unrelated features.

## 4. Verification

The client production build completes successfully with:

```bash
cd client
npm install
npm run build
```

The backend requires a PostgreSQL `DATABASE_URL`. After configuring the environment, initialize the schema and run the API with:

```bash
cd server
npm install
npx prisma db push
npm start
```

The API health check is available at `GET /health`. The core API endpoints are:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/tools` | List persisted tools |
| `POST` | `/api/tools` | Create a tool with `name` and `description` |
| `PATCH` | `/api/tools/:id` | Set or toggle `isAvailable` |

## 5. Deployment and Submission Links

No Vercel, Netlify, Render, Railway, Neon, or Supabase credentials were available in the execution environment, and no PostgreSQL service was available locally. The code is deployment-ready through `VITE_API_URL`, `PORT`, `FRONTEND_URL`, the `/health` endpoint, and the documented Prisma setup, but no fabricated cloud deployment URL is included.

- **Frontend Deployment Link:** Not provisioned because hosting credentials were unavailable.
- **Backend Deployment Link:** Not provisioned because PostgreSQL and hosting credentials were unavailable.
- **Public Repository:** https://github.com/syedtalhas121-Kalvium/community-tool-library-mvp
- **Pull Request:** https://github.com/syedtalhas121-Kalvium/community-tool-library-mvp/pull/1
- **Google Drive Video Link:** https://drive.google.com/file/d/1GiocYyKO3ZS2iWjsQ76p3Tae8jQK2boI/view?usp=sharing

