# Security

- Keep Gemini and other provider credentials only in `backend/.env` or the
  deployment platform's server-side environment settings.
- Never put secrets in `EXPO_PUBLIC_*` variables; those values are included in
  the mobile bundle.
- Revoke a credential immediately if it is committed or shared publicly.
- Report vulnerabilities privately to the repository owner rather than placing
  credentials or exploit details in a public issue.
