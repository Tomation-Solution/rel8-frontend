# Rel8 membership portal

Web app for association **members** (dues, events, chat, applications tracking after join).

## Commands

```bash
yarn
yarn dev
yarn build
yarn lint
```

Standalone:

```bash
VITE_CLIENT=yayi yarn build
VITE_CLIENT=hamzat yarn build
```

## Package manager

Use **yarn** only (`yarn.lock`). Do not commit `package-lock.json`.

## Notes

- Tenant comes from the subdomain / Host; API calls go through the shared axios layer.
- Application fees after approval: `ApplicationFeeGate` / `ApplicantFeePanel` (MP-10).
- See `AGENTS.md`, `CLAUDE.md`, and `REDESIGN.md`.
