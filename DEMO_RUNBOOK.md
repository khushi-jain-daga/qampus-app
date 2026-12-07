# QAMPUS 2.6 — demo runbook

This is an independent university intelligence prototype. No private ERP access or official university authorization is claimed. Work is committed to major-project-v2. The default development branch is not a deployment.

## Windows: get the latest code

Use an existing clean checkout (preserve uncommitted work), or clone the public repository.

```powershell
git fetch origin
git switch major-project-v2
git pull --ff-only origin major-project-v2
```

## Terminal 1: backend from repository root

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
$env:QAMPUS_ENABLE_LOCAL_ACCOUNTS="0"
$env:QAMPUS_ENABLE_GENERATIVE_AI="false"
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --no-proxy-headers
```

Open http://127.0.0.1:8000/qampus for the web demonstration, http://127.0.0.1:8000/knowledge-admin for structural data audit, and http://127.0.0.1:8000/docs for OpenAPI. No LLM key required.

## Terminal 2: browser version of native frontend

```powershell
npm ci
$env:EXPO_PUBLIC_QAMPUS_API_URL="http://127.0.0.1:8000"
npx expo start --web
```

For an Expo Go device on trusted local Wi-Fi, replace localhost in the frontend setting with the development computer's LAN IP and bind backend to that interface, with local account mode OFF. Restrict CORS to required browser origins for deployment. Do not expose local collaboration through a tunnel or use real student credentials. If needed, show the browser version on the same laptop instead.

## Docker alternative for public-information backend only

```powershell
docker build -t qampus-demo .
docker run --rm -p 127.0.0.1:8000:8000 qampus-demo
```

Docker recipe added, but image build must be verified before relying on it. It is not a hosted deployment.

## Demonstration sequence and expected outcomes

1. Home: switch student/parent/faculty personas. This is display preference only.
2. Ask QAMPUS: query "Where is the life sciences research lab?" and open source evidence.
3. Ask about a current viva deadline: expected abstention. Do not present fictional notices as real.
4. Academic research demo: ask project deadline with branch unset, then CSE, then ECE; synthetic scope changes the answer.
5. Academic fee estimator: choose a programme and duration; explain constant-fee assumption.
6. Living: compare ten published hostel options by budget. No live vacancy.
7. Assist: fee deducted twice; show relevant university support channel.
8. Explore: browse facilities and public business listings. Map search only, not validated walking route.
9. Career: self-rate skills and inspect gap tasks; illustrative, not employability prediction.
10. Planner: paste a non-sensitive sample notice, inspect candidate action/date, copy to draft, manually confirm due date, save and complete.
11. Knowledge health: show structural audit, known conflicting rules and dataset digest.
12. Run tests and corpus evaluation; show measured results rather than claiming generalization.

## Verification

```powershell
python -m unittest discover -s backend -t . -p "test_*.py" -v
python -m backend.evaluate_retrieval
python -m backend.knowledge_admin audit
python -m backend.knowledge_graph --output local_data/demo-knowledge.sqlite
npx tsc --noEmit
npm run lint
```

Use a fresh SQLite export path each time. For the optional controlled collaboration demo, use loopback-only backend, no proxy, explicitly set QAMPUS_ENABLE_LOCAL_ACCOUNTS=1 and create fictional pseudonyms; disable immediately after. This is not production authentication.

## Submission evidence checklist

- [ ] Capture actual working home, assistant, planner, fee calculator and knowledge audit screenshots.
- [ ] Verify mobile layout and navigation on a physical device or emulator.
- [ ] Record the commit SHA and CI run, measured test count, evaluation failures and environment.
- [ ] Finalize six-chapter report, diagrams, PPT and contribution statement using actual implementation.
- [ ] Confirm required university submission and team details with mentor.

Do not describe the public dataset as complete, the route graph as surveyed, the retrieval evaluation as independent, or the local account prototype as production-secure.

## Optional protected learning demo (local web only)
From the repo root, create a fresh fictional learning DB:

```powershell
python -m backend.learning_store seed
$env:QAMPUS_ENABLE_LEARNING_DEMO="1"
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --no-proxy-headers
```

The seed prints four randomly generated demo passwords once; keep them local. Start Expo web with the API URL http://127.0.0.1:8000 and port 8081. Home → Learn & Quest. Sign in as student_demo and solve original MCQs; sign out and sign in as parent_demo or teacher_demo to view only the linked student. Teacher can add one of the review options; student can revoke either link in Sharing. student_other is deliberately unlinked. To restore a fictional link after review: python -m backend.learning_store link parent_demo student_demo. No real student data, no tunnel or LAN backend access for this feature. Disable the feature after demo. The local account module is NOT production SSO and requires security review before any real-world rollout.

## Dashboard connection troubleshooting
Open http://127.0.0.1:8000/api/knowledge/inventory directly in your browser. A JSON response containing counts confirms backend endpoint availability. If unavailable, check the backend terminal for startup exceptions. Restart Expo with `$env:EXPO_PUBLIC_QAMPUS_API_URL="http://127.0.0.1:8000"` and `npx expo start --web --port 8081 --clear`. Desktop navigation uses a left rail; phone uses bottom tabs. Preserve local app.json changes. Use only fictional protected learning accounts.

## Mobile connection fix
Use `ipconfig` on the laptop and find the Wi-Fi adapter IPv4, not the example address 192.168.1.5. Start backend with learning demo disabled and `--host 0.0.0.0` on trusted private Wi-Fi only. Open `http://YOUR_IPV4:8000/api/health` in the phone browser first. In QAMPUS Profile, enter the actual `http://YOUR_IPV4:8000` and Save & test connection. A successful connection test now saves the address for subsequent launches. Protected learning access remains laptop-loopback only. No need to install new packages for this update.


## End-to-end viva: mentor-reviewed projects (2026-12-08)

This demonstration uses a separate disposable SQLite database with fictional accounts.
Do not use real university records. Start the backend on loopback only, with the
protected learning demo explicitly enabled. These commands assume a Windows
PowerShell terminal at the repository root and an installed virtual environment.

```powershell
.\.venv\Scripts\Activate.ps1
$env:QAMPUS_LEARNING_DB="local_data/viva-demo.sqlite"
$env:QAMPUS_ENABLE_LEARNING_DEMO="1"
$env:QAMPUS_ENABLE_LOCAL_ACCOUNTS="0"
$env:QAMPUS_ENABLE_GENERATIVE_AI="false"
python -m backend.learning_store --db $env:QAMPUS_LEARNING_DB seed
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --no-proxy-headers
```

Use a new database filename if the seed command reports that the file is already initialized.
Keep the generated passwords private. In a second PowerShell terminal:

```powershell
$env:EXPO_PUBLIC_QAMPUS_API_URL="http://127.0.0.1:8000"
npx expo start --web --port 8081 --clear
```

1. Select Student, open Learning studio > Mentor & linked performance (or Profile >
   Student demo sign-in), sign in as student_demo, and open Projects.
2. Submit a fictional project with a descriptive outcome and a safe public evidence
   URL. Observe pending status and no project reward.
3. Sign out, return Home, switch to Teacher, open Assigned student progress, and
   sign in as teacher_demo. Open Projects for the assigned student.
4. Request revision with specific feedback. Sign out and switch to Student.
   Open Projects, select Revise submission, improve the outcome, and resubmit using
   the same evidence URL.
5. Switch to Teacher again and mark the pending submission reviewed with feedback.
   The database awards 50 XP exactly once.
6. Switch to Parent, sign in as parent_demo, and inspect the linked student's
   Projects and Progress. No submission or review action is shown.
7. Optionally demonstrate that an unlinked student is inaccessible, and that student
   revocation removes a parent's access. Restore links only if needed for the demo.

The mentor decision is a fictional human-review event, not official university
certification. URL syntax is checked; linked evidence content is not automatically
verified. The project submission view is backed by the local SQLite database.
Personal Growth Passport and the authenticated learning XP remain separate.
Stop the loopback backend after the demonstration. For a phone on Wi-Fi, restart
with the protected learning demo disabled and follow the public-information LAN
instructions above.


## Android installation package and final features

The standalone APK is generated by the **QAMPUS Android APK** GitHub Actions
workflow. Open the repository Actions tab, select this workflow and open a
successful run. Download the `QAMPUS-Android-installation` artifact, unzip it,
and install `QAMPUS-Android.apk`. Verify the included SHA-256 checksum if needed.
The build uses a demonstration signing key from the generated Android project,
not a production Play Store signing key. The JS bundle is embedded and Expo Go
and Metro are not required. Do not install an APK from an untrusted mirror.

For a normal trusted Wi-Fi demonstration, keep phone and laptop on the same
private network and run from the repository root:

```powershell
git pull --ff-only origin major-project-v2
powershell -ExecutionPolicy Bypass -File scripts/start-phone-backend.ps1
```

If the Wi-Fi interface is named differently, use
`-BackendHost YOUR_PRIVATE_IPV4`. Open the health URL printed by the launcher
on the phone browser first. In QAMPUS Profile, save the printed base URL. Allow
Windows Firewall access only on the private network if needed. Local learning
practice, planner, journey and personal portfolio work without the backend;
source-based requests need the running backend and external learning links need
Internet. Do not expose the port through the router or a public tunnel.

### Full three-role Android viva using USB (optional)

A protected fictional-account demonstration can be attempted without opening
private account endpoints to Wi-Fi. Install Android SDK Platform Tools
(`adb`), enable USB debugging on the phone, authorize the laptop and connect
one device by USB. Stop the LAN backend first. Run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/start-viva-phone.ps1
```

The launcher sets up `adb reverse tcp:8000 tcp:8000` and a loopback-only
backend with an isolated fictional SQLite database. Set the app's backend URL
in Profile to `http://127.0.0.1:8000`, then use the generated fictional accounts
and the mentor project demo above. If the database already exists, use existing
demo credentials or choose a fresh filename with `-Database`.
Do not use real credentials. Stop the backend and remove USB debugging
authorization after demonstration. If USB forwarding is unavailable, use the
laptop web demo for protected functions. This path requires device testing.

### Final product scope

Student: My University Day, local planner, free learning links and DSA practice,
five-direction eight-semester journey, campus opportunities with source/date
caveats and registration-check planner drafts, Growth Passport, shareable
evidence portfolio and JECRC Connect. Teacher: assigned-student progress,
practice accuracy, topic mastery, weak-topic priorities and pending project
reviews. Parent: linked progress and project feedback, accommodation and
published fee estimator. Role selection is presentation and route control,
while private record access requires a matching authenticated demo account.
Personal local journal and authenticated reviewed projects are kept separate;
this is not a production ERP or live campus-event integration.
