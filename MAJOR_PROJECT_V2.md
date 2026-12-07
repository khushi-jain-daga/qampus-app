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

## Phase 2 — document intelligence (2.1)
Open /document-workspace on the running FastAPI backend, or use the new home card. The web workspace supports role-specific notice candidate extraction and DOCX compliance checks using requirements from the supplied JECRC sample. It flags page size, margins and detectable abstract length; standalone heading detection is not proof of content quality. Unimplemented style/diagram/originality checks are explicitly marked for review. No upload storage or external LLM call is implemented. Do not send confidential documents to a public test instance. Role choices are presentation only, not authentication. This is independent of ERP. Test: python -m unittest backend.test_document_intelligence -v. Full API and mobile testing remain necessary.

## Phase 3 — public-source knowledge (2.2)
Source-reviewed seed: 27 official landing pages, 11 schools, 46 programme fee rows (2026–27), 32 curated knowledge records. These are not a live crawl. Each record links to its source and review date; cached snapshots can be stale. Conflicting scholarship boundary and convocation snapshots require verification. /knowledge-workspace offers search, sources and cost estimation. Search uses deterministic token overlap, not the full research RAG pipeline. Costs are estimates, never a personal entitlement. Run python -m unittest backend.test_jecrc_knowledge -v. No credentials, personal records, or external generative API needed. Full crawling, PDF extraction, historical versioning, robust retrieval, integration testing and deployment are still outstanding.

### Public source discovery utility
After verifying site terms and permission, run `python -m backend.jecrc_discovery --confirm-permission --max-pages 40 --output local_data/discovery-001.json`. Run again with a new output and `--previous local_data/discovery-001.json` to compare URL inventory and HTML hashes. Strict single-host allowlist, robots, minimum 2-second delay, bounded response size and no redirects, no query strings or login URLs; PDF links only. The filter is not exhaustive; review discovered URLs before extraction. Not-seen URLs do not imply deletion; HTML hash changes do not necessarily mean policy changes. No live crawl has been executed from this session. Tests: python -m unittest backend.test_jecrc_discovery -v.

### Knowledge expansion — 7 December 2026
33 sources, 11 schools, 46 academic fee rows and 137 curated facts. Added 105 facts from inspected official pages: scholarships, admission, attendance, hostel/transport, refund, library, clubs, campus services, IAESTE, research labs and historical placements. Numeric values are structured where appropriate. Scholarship and refund ambiguities are marked conflict. The original fee table rows are preserved. Source snapshots are not guarantees of current services. PDF contents, individual faculty profiles and complete syllabus records still pending. New tests are written, not yet executed in the local runtime.

### Academic directory expansion
Added 52 CSE faculty directory entries (public roles and qualifications only; roster date unknown), 105 catalogue entries and 5 other academic evidence records. Programme catalogue entries are not verified live admissions or separate fee rows. Faculty entries do not assert current appointments. The 2026–27 calendar PDF link was located but its contents could not be retrieved/rendered. Counts: {"sources":36,"schools":11,"fees":46,"facts":299}. No new test execution claimed.

### Phase 4: academic rules, governance and scoped curriculum
Added 82 facts (26 admission rules, 43 council memberships, 7 research-expertise listings and 6 school facts), 7 source records and 67 course rows. All curriculum entries specify 2024–2028 B.Tech CSE Cyber Security (EC-Council), PDF pages 5–8 (physical numbering), and explicitly carry text-only extraction status because screenshot rendering failed. The printed semester II total of 21 differs from 23 summed credits; the API returns verify, not a corrected total. Curriculum retrieval abstains for unsupported cohorts and requests context when absent. Council entries are undated roles, not confirmed current appointments or additional distinct faculty. Counts {"sources":43,"schools":11,"fees":46,"facts":381,"curriculum":67}. JavaScript construction validated unique record IDs, source joins and semester totals; Python tests added but not run.

### Evidence graph and offline relational snapshot
549 nodes (548 data records plus 1 derived scheme node), 618 explicitly derived links (505 supported-by, 46 exact fee-to-school, 67 course-to-scheme). No person matching inferred. /api/knowledge/graph and /api/knowledge/related expose graph statistics and bounded neighborhood lookup. The local export command `python -m backend.knowledge_graph --output local_data/knowledge-001.sqlite` creates a new SQLite file with nodes, edges, records, metadata, integrity checks and foreign keys. It never overwrites existing snapshots. This is a portable export utility, not a deployed SQL database or replacement for JSON retrieval. Graph tests written but not executed; counts calculated from the committed seed.

### Phase 5 — Living and Assist (2.3)
Added 19 source-linked service routes and five source records; 10 existing hostel price records enriched with housing attributes. Service routing is deterministic phrase matching with an explicit clarification fallback and safety resource priority, not emergency triage or official procedure validation. Accommodation comparison filters published first-year installment totals plus user-specified extras; no live availability or booking, no invented registration breakdown, no inferred off-campus AC status. /life-workspace is linked from the mobile home. Nine unit tests written, not run. Current counts {"sources":48,"schools":11,"fees":46,"facts":400,"curriculum":67}. Career and innovation routes are resource discovery only, not live jobs or recommendations. No private student records or authentication added.

### Phase 6 — Explore, Career and opportunity discovery (2.4)
Added 34 source-linked facts, 5 sources; 19 categorized resource records (7 enriched existing facts), 16 opportunity records. One dated historical event; undated programmes never marked open. Eight QAMPUS-authored career templates, six skills each, weighted 0–3 self-rating and ranked learning tasks; not validated job criteria. No location coordinates, walking paths, live vacancies or accessibility claims. /growth-workspace linked from mobile home. Nine tests written, not run. Counts {"sources":53,"schools":11,"fees":46,"facts":434,"curriculum":67}. No user profile storage. Sources are indexed snapshots, confirm live availability.

### Phase 7 — unified evidence assistant and local discovery (2.5)
Replaces legacy hard-coded /api/chat responses (except timetable branch) with word/character TF-IDF retrieval, evidence references, clarification, abstention and conflict flags. This is an extractive adaptation, not the research benchmark or end-to-end generative RAG. 7 third-party local business listings and 3 JIC information records, separated from official facts. Map searches only; generic Dijkstra implementation tested with synthetic graphs once tests run. No surveyed campus graph. Counts {"sources":54,"schools":11,"fees":46,"facts":444,"curriculum":67}. Tests written but runtime verification pending.

### Phase 8 — unified hub and controlled local collaboration
Open /qampus for a unified web hub linked from the mobile homepage. Includes evidence assistant, destination directory, all four existing workspaces and a local collaboration board. Collaboration is disabled by default; use QAMPUS_ENABLE_LOCAL_ACCOUNTS=1 only on a trusted local machine bound to 127.0.0.1 with proxy headers disabled. No public deployment. SQLite account/project/session data with PBKDF2 password hashes, hashed expiring tokens, consent, deletion, owner checks and complementary skill matching; no university SSO, personal profile display, messaging, or production moderation/rate limiting. Local DB ignored in Git. Four store unit tests and four hub API smoke tests added; tests not yet executed. The mobile screen links to the hub; this is not a complete native UI redesign. To test on your own machine run python -m unittest discover -s backend -t . -p 'test_*.py' -v. Never expose local demo accounts through a tunnel or proxy.
