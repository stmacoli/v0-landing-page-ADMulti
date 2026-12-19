# ADMulti Analytics — publicação
- Production and preview write to the same dedicated project using separate gateway functions, separate credentials and an explicit environment stamped by each gateway; the three historic pilot events remain preview.
- Production secret is server-only and unrelated to the preview secret. The production gateway stamps production regardless of request input.
- Live database ingestion is capped at 120/minute and 3,000/day (São Paulo); excess events are intentionally dropped, not inferred. Existing 90-day retention and opt-out remain.
- Public live RPC only exposes aggregates to admins whose password has been changed and whose Auth session was created after activation. Preview RPC continues to show preview data only.
- Use the protected preview /admin/analytics/password to rotate an initial test password. This route is disabled in public production. Do not put any passwords in Git or chat. Verify the password change and revocation in Auth and approve production access before opening live metrics.
- Expected routes: legacy QR /c/adm-001 → home, existing /links → page view with unknown attribution, unique NFC /c/adm-001/nfc → Links, /c/szr-google-001/qr and /studiozileiderocha/links → Google directly. No changes to other site content.
