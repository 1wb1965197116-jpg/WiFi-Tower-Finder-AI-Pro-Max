# WiFi Tower Finder AI Pro Max

A Render-ready, iPhone-friendly connectivity intelligence dashboard.

## Current v1 capabilities
- Mobile-friendly web dashboard
- Backend health and capability endpoints
- Connection scoring based on supplied signal, speed, latency, packet-loss and trust measurements
- Optional OpenAI connectivity recommendations using the Responses API
- Nearby mapped internet-access listings from OpenStreetMap Overpass, with user-approved browser geolocation
- Optional PostgreSQL connectivity check
- Explicit iOS capability and privacy disclosures

## Run
Node.js 22; `npm install`; `npm start`. Open the service URL.

## API
- `GET /health`
- `GET /api/status`
- `POST /api/analyze` with JSON `{"networks":[{"name":"Home Wi-Fi","signal":-60,"downloadMbps":100,"latencyMs":30,"packetLoss":0,"secure":true}]}`
- `GET /api/hotspots?lat=40.7&lon=-74.0&radius=3000`

## Render
Build: `npm install`
Start: `npm start`
Health check: `/health`
Node: 22.x

Optional environment variables: `OPENAI_API_KEY`, `OPENAI_MODEL`, `DATABASE_URL`.

## Platform limits
iOS does not allow ordinary third-party apps to freely scan all nearby Wi-Fi networks, access all neighboring cellular tower radio details, or force-join arbitrary networks. This project does not bypass iOS restrictions. Starlink router telemetry and cellular coverage/tower data require separately configured, authorized providers. OpenStreetMap hotspot listings are community-contributed and do not verify live availability or free access.
