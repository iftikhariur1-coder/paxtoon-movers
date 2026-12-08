PAخTOON MOVERS — Cloudflare Pages + D1 version

IMPORTANT
This package replaces the current demo. It includes a server API and a D1 schema.
Do not publish real passenger data until you have tested the system and set a strong admin password.

1) GitHub
- Extract this ZIP.
- Upload ALL contents inside the extracted folder to the ROOT of the existing paxtoon-movers GitHub repository.
- Keep the folders named "functions" and "schema" at the repository root.
- Commit the changes.

2) Create D1 database in Cloudflare
- Cloudflare Dashboard > Storage & databases > D1 SQL Database > Create database.
- Name it: paxtoon-movers-db
- Open the database > Console / SQL and run all SQL from schema/schema.sql.

3) Bind D1 to Pages
- Workers & Pages > paxtoon-movers > Settings > Functions > D1 database bindings.
- Add binding:
  Variable name: DB
  D1 database: paxtoon-movers-db
- Save. Make sure the binding is for Production (and Preview too if testing preview deployments).

4) Set secrets / environment variables
- Pages project > Settings > Variables and Secrets.
- Add Production variables:
  ADMIN_PASSWORD = choose a long unique password (at least 16 characters)
  SESSION_SECRET = a different random secret (at least 32 random characters)
- Treat both as secrets. Never put them in index.html or GitHub.
- Save and redeploy the latest deployment.

5) Test before public use
- Open https://paxtoon-movers.pages.dev
- Create a test booking using your own test name/number.
- It should save to D1 and open WhatsApp with the booking number.
- In the admin area, sign in using ADMIN_PASSWORD; approve/reject/cancel the test booking.
- Test the same seat on overlapping route segments and on non-overlapping segments.
- Delete test passenger records from D1 after testing.

Behavior
- New requests are pending for 15 minutes and hold the seat temporarily.
- Approved bookings lock the seat for overlapping route segments.
- Same seat may be sold again on a non-overlapping segment on the same date.
- Fares and route order are enforced by the server.
- This package is a first production-oriented implementation; perform the tests above before taking real payments.

Security notes
- Admin session cookie is HttpOnly, Secure, SameSite=Strict, and expires after 8 hours.
- Use HTTPS only.
- Do not share the admin password.
