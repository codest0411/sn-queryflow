# SN-QueryFlow

![Next.js](https://img.shields.io/badge/Next.js-16-0B0A09?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Cloudflare Pages](https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)
![Cloudflare D1](https://img.shields.io/badge/Cloudflare_D1-SQLite-2DD4BF?style=for-the-badge&logo=cloudflare&logoColor=white)
![Vitest](https://img.shields.io/badge/Tested_with-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-FF9F1C?style=for-the-badge)

**SN-QueryFlow** is a visual ServiceNow `GlideRecord` and `GlideAggregate` query builder, encoded-query compiler, and server-side JavaScript generator built with Next.js (App Router), TypeScript, Tailwind CSS, and **Cloudflare Pages + Cloudflare D1**.

Stop hand-typing repetitive `addQuery()` chains or debugging malformed `^`-delimited encoded queries. Build filters visually, inspect the live encoded query tokens, and export clean ES5/ES12-compatible ServiceNow scripts in seconds.

---

## Features

- **Visual Query Blueprint:** Configure table names (with quick chips for `incident`, `cmdb_ci_server`, `em_alert`, `change_request`, `sc_req_item`, `sys_user`), switch between `GlideRecord` and `GlideAggregate`, toggle `addActiveQuery()`, and set `orderBy()` and `setLimit()`.
- **Full Operator Support:** Supports `=`, `!=`, `CONTAINS`, `STARTSWITH`, `ENDSWITH`, `IN`, `ISEMPTY` (`addNullQuery`), and `ISNOTEMPTY` (`addNotNullQuery`).
- **Dual Output Modes:**
  - **Standard Script:** Clean, properly indented `addQuery()`, `addNullQuery()`, `addNotNullQuery()`, and `addActiveQuery()` calls.
  - **Encoded Query Script:** Compact `addEncodedQuery('...')` output with a live `^`-token preview strip.
- **One-Click Export:** Copy scripts to your clipboard with instant feedback or download them directly as `.js` files.
- **Quick Presets:** Jump straight into common workflows like *Active P1 Incidents*, *Linux Servers in Production*, *Open Event Management Alerts*, *Active Incident Count*, and *Unassigned Normal Changes*.
- **Cloudflare D1 Query Vault:** Save, reload, and manage custom query blueprints via **Cloudflare Pages Functions** and **Cloudflare D1** (with automatic `localStorage` fallback when running offline).

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run unit tests
npm test

# 4. Run production build (static export to ./out)
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Deploying to Cloudflare Pages & D1

SN-QueryFlow is pre-configured for **Cloudflare Pages** (`output: "export"` to `out/`) and **Cloudflare D1** (`functions/api/queries*` + `wrangler.toml` + `migrations/0001_init.sql`).

1. **Create the D1 database:**
   ```bash
   npx wrangler d1 create sn-queryflow-db
   ```
   Copy the `database_id` printed by Wrangler into `wrangler.toml`.

2. **Apply the D1 schema migration:**
   ```bash
   # Local D1 (for testing with wrangler pages dev)
   npm run db:migrate:local

   # Remote D1 (for production)
   npm run db:migrate:remote
   ```

3. **Preview locally with Cloudflare Pages Functions + D1:**
   ```bash
   npm run cf:dev
   ```

4. **Deploy to Cloudflare Pages:**
   ```bash
   npm run cf:deploy
   ```
   Or connect your GitHub repository in the **Cloudflare Dashboard → Workers & Pages → Create → Pages**, set:
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **D1 binding:** Bind `DB` to `sn-queryflow-db` under *Settings → Functions → D1 database bindings*.

---

## Project Structure

```text
├── functions/
│   ├── types.ts                  # Cloudflare Pages / D1 TypeScript interfaces
│   └── api/
│       ├── queries.ts            # GET & POST /api/queries (Cloudflare D1)
│       └── queries/[id].ts       # DELETE /api/queries/:id (Cloudflare D1)
├── migrations/
│   └── 0001_init.sql             # D1 SQLite schema for saved_queries
├── src/
│   ├── app/
│   │   ├── globals.css           # Custom Nocturne Telemetry theme
│   │   ├── layout.tsx            # Space Grotesk & JetBrains Mono fonts
│   │   └── page.tsx              # Split-screen Visual Builder & Live Preview
│   ├── components/
│   │   ├── CodePreview.tsx       # Syntax-highlighted code viewer & export
│   │   └── SavedQueriesPanel.tsx # Cloudflare D1 / localStorage query vault
│   └── lib/
│       ├── presets.ts            # Built-in ServiceNow query presets
│       ├── queryGenerator.ts     # Pure TypeScript GlideRecord/Aggregate engine
│       ├── queryGenerator.test.ts# Vitest unit test suite
│       └── savedQueriesClient.ts # D1 API client with localStorage fallback
├── next.config.ts                # Static export configuration for CF Pages
└── wrangler.toml                 # Cloudflare Pages & D1 configuration
```

---

## How to Contribute

Contributions are welcome!

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Add or update unit tests in `src/lib/queryGenerator.test.ts`.
3. Verify tests, linting, and the production build pass:
   ```bash
   npm test && npm run lint && npm run build
   ```
4. Open a Pull Request describing your changes.

---

## License

Released under the [MIT License](LICENSE).
