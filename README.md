# Batam 100 Itinerary

Mobile-first static itinerary for Sayyid's 100th-hackathon Batam celebration.

## Local preview

Open `index.html` in a browser, or serve the directory with a static HTTP server.

## Current scope

- Three-day itinerary
- Local-storage checklists and side quests
- Demo-only shared-expense calculator

## Boundaries

No payments, credentials, external integrations, deployment, or production service changes are in scope.

## Validation

Run `python3 validate.py` from the repository root. The dependency-free check verifies local CSS and JavaScript links, preserved three-day and demo-only boundaries, use of the existing `batam100` localStorage key, absence of remote stylesheet dependencies, and JavaScript syntax when Node is available.

Result: passed locally with `python3 validate.py`.
