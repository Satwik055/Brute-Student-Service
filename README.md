# Brute Student Service

JavaScript API for the Brute Android app. It runs on Cloudflare Workers and uses Cloudflare D1 for student records.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/v1/students?page=1&limit=20` | List students with pagination |
| GET | `/api/v1/students/search?q=example` | Search for students by name |
| GET | `/api/v1/students/{id}` | Get one student by internal numeric ID |
| GET | `/api/v1/status` | Verify a deployment. Returns `{"status":"ok"}` as JSON |

The student endpoints return JSON. Pagination starts at page 1. The default limit is 20, and the maximum is 100. The list response includes `hasMore`. Search matches names case-insensitively and returns IDs you can pass to the detail route.

## Deploy

1. Open the repository in GitHub Codespaces.
2. Open a terminal in the directory containing the Wrangler configuration.
3. Check that the configuration targets the existing Worker and D1 binding. Sign in to Cloudflare if prompted.
4. Run:

   ```bash
   npx wrangler deploy
   ```

5. Open the Worker URL printed by Wrangler and append `/api/v1/status`. A successful check returns `{"status":"ok"}`.

Commit and push the changes to preserve them in GitHub. If Cloudflare Workers Builds is connected to this repository, pushes to the configured production branch deploy automatically.

## Data and access

Keep credentials in Cloudflare secrets. Use fictional student records in examples and shared test environments. The documented v1 student routes have no authentication. Protect access before serving real student data, since the detail route can return personal information.
