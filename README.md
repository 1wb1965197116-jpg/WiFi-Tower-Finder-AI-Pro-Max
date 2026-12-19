# WiFi Tower Finder AI Pro Max

An iPhone-friendly connectivity intelligence dashboard deployed on Render.

## Live deployment

- App: https://wifi-tower-finder-ai-pro-max.onrender.com
- Render service dashboard: https://dashboard.render.com/web/srv-dciro1uq1p3s73cojusg
- GitHub: https://github.com/1wb1965197116-jpg/WiFi-Tower-Finder-AI-Pro-Max

## Current capabilities

- Responsive mobile dashboard for iPhone and desktop browsers.
- Backend health and configuration status.
- Connection ranking based on user-supplied signal strength, download speed, latency, packet loss, and trusted/secure status.
- Optional OpenAI connectivity advice through the Responses API; local scoring remains available without an OpenAI key.
- Nearby mapped internet-access listings from OpenStreetMap/Overpass, using browser geolocation only after the user taps the lookup button.
- On-demand latency, download, and upload test between the browser and this Render app server. This is not a carrier-certified or independent internet speed test; results measure the route to the app's hosting region.
- Optional nearby cellular cell-record lookup from OpenCellID, using user-approved browser geolocation.
- Optional PostgreSQL connectivity check when `DATABASE_URL` is configured.

## API routes

- `GET /health` — service health.
- `GET /api/status` — AI, database, cellular-provider configuration, and platform capability status.
- `POST /api/analyze` — rank supplied network measurements. Example body:

  ```json
  {
    "networks": [
      {
        "name": "Home Wi-Fi",
        "signal": -60,
        "downloadMbps": 100,
        "latencyMs": 30,
        "packetLoss": 0,
        "secure": true
      }
    ]
  }
  ```

- `GET /api/hotspots?lat=40.7&lon=-74.0&radius=3000` — nearby mapped internet-access listings (radius is capped by the server).
- `GET /api/cellular/nearby?lat=40.7&lon=-74.0&radius=750&radio=LTE` — nearby OpenCellID community cell records. Supported radio filters include `GSM`, `UMTS`, `LTE`, `NR`, `NBIOT`, and `CDMA`.
- `GET /api/speedtest/download?bytes=1048576` — download-test payload, capped at 1 MiB.
- `POST /api/speedtest/upload` — upload-test endpoint, capped at 256 KiB.

## Configure optional services

Set secrets in **Render Dashboard → this web service → Environment**. Do not commit secret values or paste them into public source files.

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Enables OpenAI-generated connectivity advice. |
| `OPENAI_MODEL` | Optional model override; defaults to `gpt-4.1-mini`. |
| `OPEN_CELL_ID_API_KEY` | Enables cellular cell-record lookup from OpenCellID. |
| `DATABASE_URL` | Optional PostgreSQL connection check. |

To enable cellular lookup:
1. Create or sign in to an OpenCellID account at https://opencellid.org/.
2. Obtain the API key from your account.
3. In Render, open this service and choose **Environment**.
4. Add `OPEN_CELL_ID_API_KEY` as the key and paste the value into the value field.
5. Save the change and allow Render to redeploy.
6. Check `/api/status` to confirm the cellular provider is configured.

OpenCellID is a community-contributed dataset. Coverage may be incomplete; cell records are not guaranteed physical tower sites, current operational sites, or a live reading of the iPhone's serving cell. OpenCellID data is licensed under CC BY-SA 4.0; the app displays provider attribution.

## Starlink local bridge (Windows)

See [`bridge/README.md`](bridge/README.md) for the optional read-only Windows companion, setup, Tailscale access, and network requirements. The bridge uses Starlink's local gRPC API and is not deployed to Render because it must run on a device with access to the private home network.

## Run locally

Requires Node.js 22.

```bash
npm ci
npm start
```

Then open http://localhost:10000.

## Render configuration

- Runtime: Node.js
- Build command: `npm ci`
- Start command: `npm start`
- Health check path: `/health`
- Branch: `main`

Render is configured for automatic deploys on commits to `main`.

## Platform limits and accuracy

- iOS does not allow ordinary third-party web apps to freely scan every nearby Wi-Fi network, expose all neighboring cellular radio details, or force-join arbitrary Wi-Fi networks. This project does not bypass those restrictions.
- Network scores are estimates based only on measurements entered by the user. They are not independently measured unless the user runs the app-path test.
- OpenStreetMap internet-access tags are community map data; they do not verify that an access point is active, free, reachable, or authorized for the user.
- The built-in speed test measures traffic between the browser and this app's Render hosting region, not general internet speed or a carrier-certified measurement.
- Starlink local bridge companion is included under `bridge/`. It runs read-only on a Windows PC, reads the official local gRPC diagnostics where reachable, and can be exposed to the user's iPhone through Tailscale Serve. The dashboard now has a bridge URL/token panel. This integration is not active until the companion is installed, the PC can reach the Starlink LAN endpoints, Tailscale Serve is configured, and the user enters the private URL/token in the dashboard. No router port forwarding or Tailscale Funnel is required or recommended.
- The app does not collect Wi-Fi passwords and does not automatically connect to networks.

## Security notes

Keep API keys in Render environment variables. Do not commit `.env` files or secret values. Browser geolocation is requested only when the user activates a location-based lookup.
