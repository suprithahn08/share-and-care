# Share & Care — Surplus to Shelter

A responsive community donation platform connecting **restaurants donating excess food** and **students donating unused books and stationery** with **orphanages in need**.

## Features

- **Donation Listings & Orphanage Needs (`#/explore`)** — Searchable, filterable by category (`Food & Meals`, `Books`, `Stationery`), urgency, status, distance slider, and sort mode.
- **Role-Based Registration (`#/register`)** — Register as a **Restaurant / Student Donor** or as an **Orphanage / Recipient** (with optional immediate active need declaration).
- **Post Donations & Need Requests (`#/post`)** — Dynamic forms for surplus food (with collection deadlines) and books/stationery, plus quick-fill demo presets (`40 surplus meals`, `30 meals needed`).
- **SmartMatch Recommendation Engine (`#/smartmatch`)** — Transparent weighted scoring across **Need Fit (40%)**, **Proximity / Distance via Haversine km (30%)**, and **Urgency / Deadline Alignment (30%)**, interactive weight sliders, SVG proximity map, and surplus allocation options.
- **Live Donation Tracking (`#/tracking`)** — 5-stage lifecycle (`Listed` → `Matched` → `Accepted` → `Pickup Confirmed` → `Collected`) with pickup confirmation modal, handover verification, and timestamped audit timeline.
- **Live Impact Dashboard (`#/impact`)** — Computed dynamically from collected donations: meals rescued, CO₂e avoided, books & stationery donated, estimated value, SVG trend & donut charts, top organisations supported, handover ledger, and CSV export.
- **Zero-Build & Local Persistence** — Pure HTML5, CSS3, and modular classic JavaScript with `localStorage` persistence and cross-tab synchronization.

## End-to-End Demo Flow

1. **Open as Donor** → Register a restaurant and post **40 surplus meals** with a collection deadline.
2. **Open as Recipient** → Register an organisation that needs **30 meals**.
3. **Show SmartMatch** → Inspect how need fit, distance, and urgency rank the matching recipient.
4. **Accept the donation** → Send the match proposal and accept as the recipient.
5. **Show tracking** → Progress status through **Accepted** → **Pickup Confirmed** → **Collected**.
6. **Show impact** → View the updated live Impact Dashboard (`+30 meals`, `+75 kg CO₂e avoided`).

## Run Locally

Open `index.html` directly in any modern browser — no build tools or package installation required.
