# Security Policy

## Reporting a vulnerability

Please report security concerns privately to the repository owner instead of opening a public issue containing exploit details or credentials.

## Credential handling

- Never commit API keys, service-account files, tokens or private environment files.
- Mobile applications must not call AI providers with embedded secrets.
- Route privileged AI requests through an authenticated backend or serverless function.
- Keep only non-sensitive service URLs in `EXPO_PUBLIC_*` variables.
- Revoke and rotate any credential immediately after suspected exposure.

## Supported version

Security fixes currently target the latest code on the default branch.
