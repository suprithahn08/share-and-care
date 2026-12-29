# ShareHope — Happy Connections

A responsive community donation platform connecting **restaurants donating excess food**, **students donating unused books and stationery**, and **households donating unused clothing** with **verified orphanages in need**.

## Live Links

- **Production App:** https://share-and-care-mu.vercel.app
- **Repository:** https://github.com/suprithahn08/share-and-care

## Features

- **ShareHope Branding & Palette:** Sunlit yellow-dominant theme balanced with fresh green (meals, verification, success) and crisp blue (education & community trust).
- **Donation Categories:** Surplus Food & Meals, Books, Stationery Kits, and **Unused Clothing & Warm Wear**.
- **Registration & Verification Column (`#/register` & `#/verify`):** Register donors and orphanages with Registration IDs (`SH-DNR-...` / `SH-ORG-...`), document type (`FSSAI`, `NGO Darpan / 80G`, `College ID`, `Government ID`), and live **Pending Review / Verified / Needs Re-check** controls visible across the platform.
- **Donation Listings & Orphanage Needs (`#/explore`):** Live search, category/urgency/status filters, distance slider, and sorting.
- **SmartMatch Engine (`#/smartmatch`):** Weighted scoring across Need Fit (40%), Distance via Haversine km (30%), and Urgency/Deadline Alignment (30%), SVG proximity map, interactive sliders, and surplus allocation options.
- **Live Donation Tracking (`#/tracking`):** Step-by-step lifecycle (`Listed` → `Matched` → `Accepted` → `Pickup Confirmed` → `Collected`) with pickup details, handover verification, and audit timeline.
- **Impact Dashboard (`#/impact`):** Live KPIs across meals rescued, unused clothing reused, books & stationery donated, CO₂e avoided, SVG trend & donut charts, verification column in the completed handover ledger, and CSV export.

## Run Locally

Open `index.html` directly in any modern browser — no build step required.
