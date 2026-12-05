# Partsdesk — PDM Electronics Inventory

A responsive browser-based inventory dashboard for managing electronic components. Built as a lightweight static web app, with no build step or external runtime dependencies.

## Run locally

Open `index.html` in a browser, or serve this directory with any static file server. For example:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Features

- Inventory overview with component, unit, low-stock, and out-of-stock totals
- Search by component, SKU, category, or location; filter by category and stock status
- Add components with SKU validation and remove existing components
- Export the inventory to CSV
- Saves changes in the browser using `localStorage`
- Responsive layout for desktop and mobile

The initial inventory is sample data. Data is stored locally in the current browser and is not shared between users or devices; connect a backend/database before using this for a shared or production inventory.
