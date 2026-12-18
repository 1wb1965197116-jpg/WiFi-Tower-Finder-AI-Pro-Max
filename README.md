# WiFi Tower Finder AI Pro Max

A starter Node.js 22 API, not yet a tower-finding application. `GET /health` returns an API health status; it does not check database connectivity. Unknown routes return 404.

## Run locally

Use Node.js 22, run `npm ci`, then `npm start`. Run `npm test` for the API test. The server listens on `PORT` (default 10000).

PostgreSQL is not provisioned or configured. `src/db.js` provides an opt-in connection pool using `DATABASE_URL`; nothing connects until application code calls `createPool()`. See `.env.example` for variable names. Set environment variables in your shell or hosting service; the app does not load `.env` files automatically. Never commit secrets.

## Render

`render.yaml` describes a Node web service and a PostgreSQL resource in Ohio. It is only a blueprint, not a deployment. In Render, select **My Workspace**, connect this repository, and review the blueprint, available plans and charges before creating anything. Applying it can create billable resources; no plan is selected here. Render will provide the database connection URL if the blueprint is applied. The database remains unconfigured until then. Workspace selection is made in the Render dashboard, not encoded in the blueprint.
