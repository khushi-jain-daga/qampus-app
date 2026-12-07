# QAMPUS 2.0 — Institutional Intelligence

Independent CSE major project prototype for university knowledge discovery and multi-stakeholder decision support. Expo/React Native, FastAPI, curated public-source data, selective evidence retrieval, SQLite knowledge export and local planner.

**Development:** `major-project-v2`. See [demo runbook](DEMO_RUNBOOK.md) for complete launch, verification and demonstration instructions and [development history](MAJOR_PROJECT_V2.md) for feature status.

The original main branch is preserved. The app requires the latest backend; updating GitHub does not deploy it automatically.

## Core interfaces
- `/qampus`: web hub
- `/knowledge-admin`: public read-only dataset audit
- `/docs`: OpenAPI reference
- Native Expo: Home, Explore, AI, Planner, Profile

## Boundaries
Curated public records, not an official live ERP. No private student data, no verified campus walking paths, no production SSO or public collaboration. Document checks and retrieval do not imply official approval. Current policies must be confirmed directly.

No generative API key is needed for the evidence assistant. Do not reuse real university passwords or expose controlled local accounts.
