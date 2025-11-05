# Innoscripta News Aggregator Frontend

A minimal Vue 3 + Vite + Tailwind frontend that lists news articles aggregated by the backend. The UI focuses on a single articles table with server-side pagination, search, sorting, and refresh.

Highlights added:
- Reusable Pagination component with page numbers, Previous/Next arrows, and ellipses (e.g., for 220 items with page size 10 → 1 2 3 4 5 6 7 8 9 10 … 22).
- Consistent loading UX: a button spinner on Refresh and an overlay spinner over the table during requests.

## Requirements coverage

According to the Backend Developer Challenge (see attachment):
- Data aggregation and storage: handled by the backend (Laravel). This frontend triggers a refresh via `POST /api/articles/refresh` (falls back to `GET`), and consumes data from `GET /api/articles`.
- API endpoints for retrieving: implemented usage via search, sorting, and pagination query parameters.
- Best practices (DRY, KISS, SOLID): code separated into views, layout, and isolated API layer; typed interfaces; small composable logic.

## Tech stack
- Vue 3 (Composition API)
- Vite
- TypeScript
- Tailwind CSS

## Project structure (relevant)
- `src/components/layout/SimpleLayout.vue` — minimal header/footer layout with title “Innoscripta News Aggrigator”.
- `src/components/common/Pagination.vue` — reusable, controlled pagination UI (props: `total`, `pageSize=10`, `currentPage`, `siblingCount=1`, `boundaryCount=1`; emits: `update:currentPage`).
- `src/views/ArticlesList.vue` — server-side table with search, sort, pagination, refresh, and loading overlay.
- `src/views/ArticleView.vue` — article detail view.
- `src/router/index.ts` — only two routes: `/` and `/articles/:id`.
- `src/App.vue` — wraps with ThemeProvider only, no sidebar.

## Running locally
```
npm install
npm run dev
```
Open: http://localhost:5173/

## Environment
- The backend base URL is set to `http://innoscripta.test/api` inside the code. If different, update `API_BASE` in `ArticlesList.vue` (or centralize via environment variable like `VITE_API_BASE`).

## Pagination usage
The `Pagination` component is controlled by the parent. Minimal example:

```
<Pagination
  :total="220"
  :page-size="10"
  v-model:currentPage="page"
  :sibling-count="1"
  :boundary-count="1"
  @update:currentPage="goToPage"
/>
```
- Emits `update:currentPage` with the selected page number.
- Uses ellipses for long ranges and disables arrows at the ends.
- Styling is Tailwind-friendly and matches the rest of the UI.

## Loading UX
- Button spinner: the Refresh button shows a spinner and is disabled while requests are in flight.
- Table overlay: a semi-transparent overlay with a spinner is displayed over the table while data is being fetched or refreshed.
- Implementation details:
  - `loading` manages the data fetch state; `refreshLoading` manages the refresh endpoint state.
  - `tableLoading = loading || refreshLoading` controls the overlay visibility.

## API contract expected by the frontend
- List articles: `GET /api/articles`
  - Query params:
    - `page`: number (default 1)
    - `per_page`: number (default 10)
    - `search`: string
    - `sort_by`: one of `title`, `source`, `author`, `published_at`
    - `sort_dir`: `asc` | `desc`
  - Response shapes supported (any of):
    1) Laravel pagination:
       - `{ data: Article[], meta: { total, per_page, current_page } }`
    2) Generic pagination:
       - `{ items: Article[], total: number }`
    3) Array: `Article[]`

- Refresh aggregation: `POST /api/articles/refresh` (frontend will attempt POST, then fallback to GET if POST fails)

- Get article by id: `GET /api/articles/:id` (optional, used by detail view when route state is absent)

### Article fields used
- `id`, `title`, `author`, `source` or `source_name`, `published_at` or `publishedAt`, `url`, `description` or `content`.

## Tests and code quality
- Recommended setup (to be added if not present):
  - Vitest + Vue Test Utils
  - Unit tests for `ArticlesList.vue` and `ArticleView.vue` to cover:
    - Query param formation for search/sort/pagination
    - Rendering of table rows and empty/loading states
    - Refresh behavior invoking `/articles/refresh` and refetching
    - Detail view fetching by id and using route state
  - Coverage target: 80%+ statements/branches/functions/lines.

### Suggested scripts
Add to `package.json` once tests are added:
```
"scripts": {
  "test": "vitest --run",
  "test:watch": "vitest",
  "coverage": "vitest run --coverage"
}
```

## Coding standards
- Keep views thin and delegate API calls to a dedicated module.
- Use TypeScript types for API responses and models.
- Keep components focused on a single responsibility.

## Sharing with backend repo
- This README describes endpoints and payloads the frontend expects.
- Coordinate on exact query parameter names and response shapes; adjust the API client or backend accordingly.

## Notes
- The UI is intentionally minimal per requirements. If additional filters (date, category, source) are added by the backend, extend the query builder and add corresponding controls above the table.
