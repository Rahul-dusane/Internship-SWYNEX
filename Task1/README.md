# Task 01 — Inventory API

This is a simple local Node.js backend built for the Backend Development Internship (Task 01: *Specify endpoints*).

> **Synthetic Data Notice:** All data in this folder (`practice-data.csv`, `data-dictionary.csv`, and `SKU-SYN-*` test examples) is **fake practice data**. There are no passwords, API keys, or real personal records anywhere in this project.

---

## What tools were used
- **Node.js** (v22) — runs the server
- **Express 5** — handles `GET`, `POST`, and `PATCH` routes
- **Zod 4** — checks that request data and filters follow the rules
- **Postman / Browser** — used to send requests and test routes

---

## Files in this folder

### Original files (kept untouched)
- `practice-data.csv` — original 24 fake inventory records (5 columns)
- `data-dictionary.csv` — explains the 5 columns
- `validation-template.csv` — original blank test template (`T01`–`T03`)

### Working & code files
- `parse-csv.js` — reads `practice-data.csv` and creates a separate working copy
- `working/inventory-data.json` — working copy of the 24 records (with an `id` from `1` to `24`)
- `server.js` — starts the Express server on `http://localhost:3000`
- `items.routes.js` — defines `GET`, `POST`, and `PATCH` routes under `/items`
- `utils/inventory.js` — Zod validation rules and JSON file read/write helpers
- `nodemon.json` — stops `nodemon` from restarting when `working/` files change

### Documentation & proof (deliverables)
- `docs/api-contract.md` — full API contract (routes, fields, rules, status codes)
- `working/validation-results.csv` — completed test table matching `validation-template.csv`
- `working/test-evidence.log` — full request/response log showing real test results

---

## How the data flows (original to output)

1. `practice-data.csv` is kept untouched as the original input.
2. `parse-csv.js` reads the CSV, keeps `sku` as text, does not silently turn empty values into `0`, adds an internal `id` (`1`–`24`), and saves `working/inventory-data.json`.
3. The API (`server.js` + `items.routes.js` + `utils/inventory.js`) reads and updates only `working/inventory-data.json`.
4. Test results are recorded in `working/validation-results.csv` and `working/test-evidence.log`.

---

## How to run it yourself

Open a terminal inside the `Task1` folder:

```powershell
# 1. Install packages
npm install

# 2. (Optional) Reset working/inventory-data.json back to the original 24 rows
node parse-csv.js

# 3. Start the server
node server.js
```

You should see: `Inventory API running at http://localhost:3000`.

### Quick ways to test
- **Browser (`GET` only):** open `http://localhost:3000/items`, `http://localhost:3000/items?role=requester`, `http://localhost:3000/items?low_stock=true`, or `http://localhost:3000/items/1`.
- **Postman (`POST` / `PATCH`):** send raw JSON with `Body -> raw -> JSON` to:
  - `POST http://localhost:3000/items` (valid synthetic example):
    ```json
    { "sku": "SKU-SYN-001", "name": "Sample Synthetic", "quantity": 10, "reorder_level": 4, "role": "owner" }
    ```
  - `POST http://localhost:3000/items` (empty input test): `{}`
  - `POST http://localhost:3000/items` (rule violation test):
    ```json
    { "sku": "SKU-SYN-002", "name": "Sample Invalid", "quantity": -5, "reorder_level": 4, "role": "admin" }
    ```
  - `PATCH http://localhost:3000/items/1` (partial update): `{ "quantity": 15 }`

All test cases and their real results are saved in `working/validation-results.csv` and `working/test-evidence.log` (**10/10 passed**).

---

## Assumptions
- **Repeating SKUs:** In `practice-data.csv`, `SKU-001` through `SKU-008` each appear 3 times with different values, and even `(sku, role)` repeats. An internal `id` (`1`–`24`) was added in the working copy so every row is kept.
- **Units:** `data-dictionary.csv` does not give units for `quantity` or `reorder_level`, so they are treated as whole count units (`0` or higher).
- **Missing values:** The original CSV has no blank cells, so empty/missing-input testing uses a synthetic `{}` request. Missing values are rejected with `400`, never guessed.
- **Roles:** `role` is checked against `owner`, `requester`, or `agent`. Login and role permissions are not part of Task 01.

## Limitations
- Data is stored in a local JSON file, not a database.
- There is no login, permission check, rate limit, pagination, or `DELETE` route.
- `parse-csv.js` splits lines by comma, which works for this clean CSV; files with commas inside quotes would need a dedicated CSV library.
- Designed to run locally on `http://localhost:3000` for practice only.
