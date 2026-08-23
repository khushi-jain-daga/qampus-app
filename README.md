# Qampus

Qampus is an independent campus-intelligence prototype designed and developed
by **Khushi Jain Daga**. Built with Expo and FastAPI, it combines a mobile
campus dashboard, classroom availability, panoramic exploration, hostel
discovery, and a grounded campus assistant.

## Secure AI architecture

```text
Expo application
      |
      | POST /api/chat (student question only)
      v
FastAPI backend
      |
      +--> Local university knowledge and timetable rules
      |
      +--> Optional Gemini enhancement using a server-only key
```

The mobile application never contains the Gemini key. If Gemini is unavailable
or not configured, known campus questions still receive deterministic answers
from the local knowledge files.

## 1. Start the backend

From the project directory in PowerShell:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Open these URLs to verify it:

- `http://127.0.0.1:8000/`
- `http://127.0.0.1:8000/api/health`
- `http://127.0.0.1:8000/docs`

### Enable Gemini

Create a **new** Gemini API key after revoking any previously exposed key. Put
the new key only in `backend/.env`:

```env
GEMINI_API_KEY=your_new_server_side_key
```

Do not place this key in the Expo application or any `EXPO_PUBLIC_*` variable.

## 2. Configure the Expo application

At the project root:

```powershell
Copy-Item .env.example .env
npm install
npx expo start --lan -c
```

The included `.env.example` currently points to the existing LocalTunnel URL.
For a different tunnel or deployed backend, update:

```env
EXPO_PUBLIC_QAMPUS_API_URL=https://your-backend.example.com
```

The value is a public backend URL, not a secret.

## Local device testing

Expo Go on a physical phone cannot reach the computer through
`127.0.0.1`. Use one of these options:

1. Use the computer's LAN IP, such as `http://192.168.1.10:8000`, while both
   devices are on the same Wi-Fi network.
2. Start LocalTunnel:

   ```powershell
   npx localtunnel --port 8000 --subdomain qampus-ai-hub
   ```

3. Put the resulting HTTPS URL in the root `.env`, then restart Expo with
   `npx expo start --lan -c`.

## API contract

Request:

```json
{
  "query": "Which classrooms are free right now?"
}
```

Response:

```json
{
  "status": "success",
  "intent": "academic",
  "response": {
    "text": "...",
    "verified": true,
    "provider": "local-knowledge"
  }
}
```

## Validation

```powershell
npm run lint
npx tsc --noEmit
python -m unittest backend.test_api
```

## Important

Qampus is an independent campus prototype. Operational information should be
confirmed directly with the university before being treated as authoritative.

## Author

**Khushi Jain Daga**  
Full-Stack Developer and creator of Qampus.
