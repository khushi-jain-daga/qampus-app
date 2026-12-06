# QAMPUS 2.0 — major project development, phase 1

This branch preserves the original campus application and adds a small application-oriented adaptation of the research paper's answer/clarify/abstain design. It is not the exact research benchmark implementation or an end-to-end evaluated RAG system. It uses deterministic topic aliases, structured context, temporal validity, scope, authority, and explicit supersession. No Gemini key is necessary for the demo.

## Demonstration
Start the backend with `python -m uvicorn backend.main:app --reload` after installing backend requirements, and start Expo using `npm install` then `npm start`. Configure the existing API URL as needed. In Qampus AI turn on the academic demo. The nine notices are entirely fictional; all responses are labeled as such. Do not rely on them for academic decisions.

- Project deadline with branch unset: clarify.
- Project deadline with CSE: 12 December 2026; ECE: 14 December; Other: 9 December.
- Internship deadline without branch: 16 December.
- Scholarship deadline: conflicting evidence, abstain.
- Library hours: unsupported, abstain.
- The default as-of date is fixed to 7 December 2026 for reproducibility.
- The optional API as_of field enables historical/future test cases.
- Room cards are timetable-based, not sensor observations: BUSY, UNSCHEDULED or UNKNOWN.

## Tests
Run `python -m unittest backend.test_academic_decision backend.test_api -v`. Run frontend type checking with `npx tsc --noEmit`. Live Gemini generation, physical occupancy, real notice ingestion, authentication and production deployment are not established by this change. Existing campus chat remains a prototype with unverified reference information.
