# Derare Desk

Chidera's personal work hub: For you, Work (projects, Studio products, clients, income), Calendar, Library with a PDF reader and highlights, Focus timer and Folders.

It runs as a website on GitHub Pages and installs on iPhone and computer as an app (Share → Add to Home Screen).

## How it is built

- `src/` – the app itself (one HTML/JS app). The same code also runs as a Claude artifact.
- `src/web/runtime.js` – connects the web version to Supabase: login, database, file storage.
- `sw.js` – offline support, and serves your private files from storage.
- `supabase/schema.sql` – the database table, row-level security and the private file bucket.
- `build.py` – builds `index.html` from `src/` (`python3 build.py`).

Your data is not in this repository. It lives in Supabase behind your login; every row and file is readable only by its owner.

## Branches

- `dev` – work in progress
- `main` – the live app (GitHub Pages serves `main`)
