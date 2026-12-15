# lendme-frontend

Vue 3 frontend for LendMe. It talks to the Spring Boot backend in the [`lendme`](https://github.com/leo-mutuku/lendme) repository.

## Stack

- [Vue 3](https://vuejs.org/) — Composition API with `<script setup>`
- [Vuetify](https://vuetifyjs.com/) — UI components ([Material Design Icons](https://pictogrammers.com/library/mdi/) via `mdi-*` names)
- [Vue Router](https://router.vuejs.org/) — routing
- [Pinia](https://pinia.vuejs.org/) — state management
- [Axios](https://axios-http.com/) — HTTP client
- [Vite](https://vite.dev/) — dev server and build
- [ESLint](https://eslint.org/) + `eslint-plugin-vue` — linting

## Getting started

### 1. Prerequisites

- **Node.js** `22.18+` or `24.12+` (see `engines` in `package.json`). Check with `node -v`.
- **npm** (comes with Node).
- **The backend running locally** on `http://localhost:8080`. The frontend loads without it, but logging in, registering and every other API call will fail.

### 2. Start the backend

In the backend project (`lendme`):

```sh
docker compose up -d       # starts PostgreSQL
./mvnw spring-boot:run     # starts the API on http://localhost:8080
```

Flyway runs the database migrations on startup. The backend is ready when you see `Started ... in X seconds` in the logs. You can confirm it at <http://localhost:8080/swagger-ui.html>.

See the backend's README for its own `.env` and setup.

### 3. Install and configure the frontend

```sh
git clone https://github.com/leo-mutuku/lendme-frontend.git
cd lendme-frontend
npm install
cp .env.example .env
```

The defaults in `.env.example` work for local development. You only need to edit `.env` if your backend runs on a different host or port.

| Variable                | Default                 | What it does                                                                                     |
| ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| `VITE_APP_NAME`         | `LendMe`                | App name shown in the UI.                                                                        |
| `VITE_API_BASE_URL`     | `http://localhost:8080/api/v1` | Full URL of the backend API. The browser calls it directly.                               |

Vite reads `.env` only at startup, so restart `npm run dev` after changing it.

### 4. Run it

```sh
npm run dev
```

Open <http://localhost:5173>. The port is fixed (`strictPort` in `vite.config.js`) because the backend only accepts requests from the origins in its CORS list; if 5173 is taken, `npm run dev` stops instead of picking another port. You should land on the login page.

### 5. Check that everything is connected

1. Open the browser dev tools → **Network** tab.
2. Go to **Create account** and submit the form.
3. You should see a request to `http://localhost:8080/api/v1/auth/register` that returns a response from the backend (a `2xx`, or a `4xx` with a validation message).

### How API requests reach the backend

```
Browser (page from http://localhost:5173)
   │  direct request, checked by CORS
   ▼
http://localhost:8080/api/v1/...  (Spring Boot)
```

The page and the API are on different origins, so the browser first sends a CORS "preflight" (`OPTIONS`) request. The backend answers it using `CORS_ALLOWED_ORIGINS` (default `http://localhost:5173`; see `SecurityConfig` in the backend). If you serve the frontend from another URL, add it there.

### Troubleshooting

| Symptom                                                  | Likely cause and fix                                                                                         |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Browser console shows a CORS error / `Network Error`     | The backend isn't running, or the page's origin isn't in the backend's `CORS_ALLOWED_ORIGINS`. Start the backend (step 2) and check both URLs. |
| API calls return `404`                                   | `VITE_API_BASE_URL` doesn't match the backend prefix. It should be `http://localhost:8080/api/v1`.                                |
| Changes to `.env` have no effect                         | Restart `npm run dev`.                                                                                       |
| `npm install` fails or shows engine warnings             | Your Node version is too old. Install Node 22.18+ or 24.12+.                                                 |
| Backend fails to start with a database error            | PostgreSQL isn't up. Run `docker compose ps` in the backend folder and check that the `postgres` container is running. |

## Scripts

```sh
npm install        # install dependencies
npm run dev        # start dev server with hot reload
npm run lint       # lint and auto-fix
npm run lint:check # lint without changing files
npm run build      # production build (output in dist/)
npm run preview    # preview the production build
```

## Project structure

```
src/
├── main.js              # App entry: creates the app and registers plugins
├── App.vue              # Root component (<v-app> + <router-view>)
├── environments/        # Reads VITE_* variables from .env
├── services/            # Axios client (base URL + auth header)
├── plugins/
│   ├── pinia/           # Pinia setup
│   └── vuetify/         # Vuetify config (theme, icons)
├── router/index.js      # Top-level routes; each module adds its own
├── modules/             # Features, one folder each (auth, dashboard, borrower, lender, admin)
│   └── auth/
│       ├── authRoutes.js
│       ├── views/       # Pages for this module
│       └── components/  # Components only this module uses
├── stores/              # Pinia stores (one file per domain, setup-store style)
│   └── constants.js     # API endpoint paths
├── layouts/
│   ├── view/            # Page shells (AuthLayout, DashboardLayout)
│   ├── components/      # Sidebar, topbar and other layout parts
│   └── navigation.js    # Sidebar menu items
├── components/          # Reusable components shared across modules
├── views/               # Pages that don't belong to a module (e.g. 404)
├── utils/               # Small helpers (formatting, etc.)
└── styles/              # Global styles
```

Vuetify components are auto-imported by `vite-plugin-vuetify`, so you can use `<v-btn>` etc. without importing them. Use the `@/` alias to import from `src/`.

### Adding a page

1. Create the view inside its module, e.g. `src/modules/borrower/views/LoansView.vue`.
2. Add a route to that module's routes file, e.g.
   ```js
   { path: 'loans', name: 'loans', component: () => import('./views/LoansView.vue'), meta: { title: 'Loans' } }
   ```
   and make sure the module's routes are spread into `src/router/index.js`.
3. Optionally add it to the sidebar in `src/layouts/navigation.js`.

### Adding a store

```js
// src/stores/loans.js
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useLoansStore = defineStore('loans', () => {
  const loans = ref([])
  const total = computed(() => loans.value.length)
  return { loans, total }
})
```

### Adding an API endpoint

Add the path to `src/stores/constants.js` and call it through the shared client so the auth header is attached:

```js
import client from '@/services'
import { endpoints } from '@/stores/constants'

const { data } = await client.get(endpoints.loans)
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the branching workflow.

## Recommended IDE setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar).

## Run with Docker

Start the backend first (`docker compose up -d --build` in the `lendme` repo), then:

```bash
docker compose up -d --build
```

The app is served by nginx on http://localhost:3000.

`VITE_API_BASE_URL` is baked in at build time (default `http://localhost:8080/api/v1`).
To point at another API, rebuild with it set, e.g.
`VITE_API_BASE_URL=https://api.example.com/api/v1 docker compose up -d --build`,
and add the frontend's URL to the backend's `CORS_ALLOWED_ORIGINS`.
