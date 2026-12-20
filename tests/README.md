# Browser tests

Checks the four therapy apps (erp, dbt, sleep, behavior) and the family pages in a real
browser (Playwright, Chromium). Nothing here is published: Pages copies only the app
folders and `.vercelignore` leaves `tests/` out.

Run everything from the repo root:

    tests/run.sh

| Test | What it checks |
|---|---|
| erp-e2e | ERP setup, step builder, ranking with a reload partway, rating, saving the ladder, starting a practice |
| erp-stripped-save | ERP opens cleanly with step-builder data saved by the Dec 17–20, 2026 build, which dropped the fear, ritual steps and choices |
| therapy-shared | All four apps: setup, backup matches saved data, restore, PIN lock (wrong PIN, right PIN, locked after reload), erase |
| therapy-save-on-hide | A save still waiting when the app is put away is written right away |
| prize-wheel-one-prize | Reward machine with a single prize left doesn't freeze the page |
| therapy-monkey | Random taps through each therapy app: no script errors, load-time cleanup keeps every field, reloads keep data |
| robustness | All eight apps open with corrupted saved data; random taps through the family pages without script errors |

Family sync (Firebase) needs network access to gstatic.com and is not covered here.
