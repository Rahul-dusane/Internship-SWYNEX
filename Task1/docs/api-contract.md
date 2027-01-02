# Inventory API Contract

> **Important:** All data in this project is **fake (synthetic) practice data** from `practice-data.csv`. No real customer, student, or company data is used.

- **Local URL:** `http://localhost:3000`
- **Data format:** JSON (`Content-Type: application/json`)
- **Data file used by the API:** `working/inventory-data.json` (copied from `practice-data.csv` by `parse-csv.js`)

---

## What this API does

This API lets you manage a small practice inventory list with three actions:
- **`GET`** — view all items or one item
- **`POST`** — add a new item
- **`PATCH`** — update part of an existing item

---

## Fields (from `data-dictionary.csv`)

If a required value is missing or empty, the API **rejects** it with an error. It never fills in missing values automatically.

| Field | Type | Required when adding (`POST`) | Rule | Meaning |
| --- | --- | --- | --- | --- |
| `id` | whole number | No (created by server) | `1` or higher; cannot be edited | Unique row number added in the working copy because `sku` repeats in the CSV. |
| `sku` | text | Yes | Cannot be empty | Fake product code (for example `SKU-001`). Saved as text. |
| `name` | text | Yes | Cannot be empty | Fake item name (for example `Sample B`). |
| `quantity` | whole number | Yes | `0` or higher (no decimals, text, or `null`) | Item count. Unit is not listed in the CSV dictionary, so we treat it as whole units. |
| `reorder_level` | whole number | Yes | `0` or higher (no decimals, text, or `null`) | Level when an item needs restocking. Treated as whole units. |
| `role` | text | Yes | Must be `owner`, `requester`, or `agent` | Practice role name. |

Extra or unknown fields (including `id`) are **rejected** with error `400`.

---

## Endpoints Summary

| Action | URL | What it does | Success | Errors |
| --- | --- | --- | --- | --- |
| `GET` | `/items` | Get all items (can filter) | `200` | `400`, `500` |
| `GET` | `/items/:id` | Get one item by its `id` | `200` | `400`, `404`, `500` |
| `POST` | `/items` | Add a new item | `201` | `400`, `500` |
| `PATCH` | `/items/:id` | Update one or more fields of an item | `200` | `400`, `404`, `500` |

---

## Detailed Routes

### 1. `GET /items` — List all items

You can add optional filters at the end of the URL:
- `?sku=SKU-001` — only items with that exact SKU
- `?role=requester` — only `owner`, `requester`, or `agent`
- `?low_stock=true` — only items where `quantity` is less than `reorder_level` (`false` returns the rest)

Unknown filter names (like `?foo=bar`) return `400`.

**Success (`200 OK`):**
```json
{
  "count": 24,
  "data": [
    {
      "id": 1,
      "sku": "SKU-001",
      "name": "Sample B",
      "quantity": 9,
      "reorder_level": 6,
      "role": "owner"
    }
  ]
}
```

**Error (`400 Bad Request`):**
```json
{
  "error": "Invalid query parameters.",
  "details": [
    { "field": "body", "message": "Unrecognized key: \"foo\"" }
  ]
}
```

---

### 2. `GET /items/:id` — Get one item

Replace `:id` with a positive whole number (for example `/items/1`).

**Success (`200 OK`):**
```json
{
  "data": {
    "id": 1,
    "sku": "SKU-001",
    "name": "Sample B",
    "quantity": 9,
    "reorder_level": 6,
    "role": "owner"
  }
}
```

**Errors:**
- `400 Bad Request` — bad ID like `/items/abc` or `/items/0`
  ```json
  { "error": "Invalid id. Must be a positive integer." }
  ```
- `404 Not Found` — ID does not exist, like `/items/999`
  ```json
  { "error": "Item with id 999 not found." }
  ```

---

### 3. `POST /items` — Add a new item

Send all 5 fields in the JSON body. The server creates the next `id` automatically.

**Example request body (synthetic data):**
```json
{
  "sku": "SKU-SYN-001",
  "name": "Sample Synthetic",
  "quantity": 10,
  "reorder_level": 4,
  "role": "owner"
}
```

**Success (`201 Created`):**
```json
{
  "data": {
    "id": 25,
    "sku": "SKU-SYN-001",
    "name": "Sample Synthetic",
    "quantity": 10,
    "reorder_level": 4,
    "role": "owner"
  }
}
```

**Error (`400 Bad Request`):** returned if body is empty, a field is missing, a value breaks a rule, or an unknown field is sent.
```json
{
  "error": "Validation failed.",
  "details": [
    { "field": "quantity", "message": "'quantity' must be >= 0." },
    { "field": "role", "message": "Invalid option: expected one of \"owner\"|\"requester\"|\"agent\"" }
  ]
}
```

---

### 4. `PATCH /items/:id` — Update part of an item

Send only the field(s) you want to change (at least 1). All other fields stay the same.

**Example request body:**
```json
{
  "quantity": 15
}
```

**Success (`200 OK`):**
```json
{
  "data": {
    "id": 1,
    "sku": "SKU-001",
    "name": "Sample B",
    "quantity": 15,
    "reorder_level": 6,
    "role": "owner"
  }
}
```

**Errors:**
- `400 Bad Request` — bad ID, empty `{}` body, `null` value, invalid value, or unknown field
- `404 Not Found` — no item exists with that `id`

---

## Response Codes Explained

| Code | Meaning |
| --- | --- |
| `200` | Request worked (`GET` or `PATCH`) |
| `201` | New item was created (`POST`) |
| `400` | Bad input (missing field, empty body, invalid rule, bad ID, bad filter, broken JSON) |
| `404` | Item ID or URL route does not exist |
| `500` | Unexpected server error |

---

## Assumptions & Limitations

1. **Duplicate SKUs:** In `practice-data.csv`, every SKU (`SKU-001` to `SKU-008`) appears 3 times with different values, and even `(sku, role)` repeats (for example `SKU-004` + `requester`). We added a unique `id` (`1`–`24`) in the working copy so no rows are lost or overwritten.
2. **Units:** The dictionary does not mention units (like kg or boxes), so `quantity` and `reorder_level` are treated as whole counts.
3. **Roles:** `role` is only checked as an allowed value (`owner`, `requester`, or `agent`). Login and user permissions are not part of this task.
4. **Storage:** Data is saved in a local JSON file (`working/inventory-data.json`), not a database.
5. **Scope:** Only `GET`, `POST`, and `PATCH` are included because those are the routes asked for in Task 01.
