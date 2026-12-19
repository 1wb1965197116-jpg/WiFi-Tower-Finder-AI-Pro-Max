# Starlink Local Bridge (Windows)

This optional companion runs on a Windows PC that can reach the Starlink router/dish over the local network. It exposes **read-only diagnostics only** and does not change Wi-Fi settings, reboot equipment, or send commands to Starlink.

## What it reads

- Starlink router diagnostics and Wi-Fi client counts where the device firmware exposes them.
- Dish diagnostics and status where supported by the installed Starlink firmware.
- Device software/hardware versions and telemetry fields returned by the local API.

The official Starlink Local Device API is gRPC: router default `192.168.1.1:9000`, dish default `192.168.100.1:9200`. Availability depends on the hardware, firmware, network routing, and router mode. See the official [SpaceX API documentation](https://github.com/SpaceExplorationTechnologies/enterprise-api/blob/master/device-api/README.md).

## Install on Windows

1. Connect the Windows PC to the home network that can reach Starlink.
2. Install Node.js 22 or newer from https://nodejs.org/.
3. Open this folder in File Explorer.
4. Right-click `install.ps1` and choose **Run with PowerShell**, or open PowerShell in this folder and run:
   `Set-ExecutionPolicy -Scope Process Bypass`
   `./install.ps1`
5. Start it with `./start.ps1`.
6. On the PC, open `http://127.0.0.1:8787/health`. It should return `bridge-running`.

The installer creates a random bearer token in `.env`. Keep that file private. It is excluded from Git by the root `.gitignore` (if your repository does not ignore it, do not commit it).

## Remote iPhone access using Tailscale

The bridge binds only to localhost by default. Do not change it to listen on all interfaces and do not port-forward it from your router.

After installing and signing in to Tailscale on the Windows PC and iPhone, publish the localhost bridge to your tailnet using Tailscale Serve:

```powershell
tailscale serve --bg 8787
```

Use the HTTPS hostname shown by Tailscale Serve from the iPhone. Tailnet access remains subject to your Tailscale identity and ACL policy. Do not use Funnel or public internet exposure.

## Current integration state

This bridge is a separate local companion. The cloud dashboard does not yet automatically discover it. The next app change will add a bridge URL/token connection panel, with the token stored only in the browser on the device where you enter it. For now, test the local bridge health endpoint and then the authenticated `GET /api/starlink/diagnostics` route.

## Network notes

- Default targets may not match your topology. The user may have an Aircove or another router between the PC and Starlink. In that case, Starlink's local subnet may not be reachable without a route or bridge placement on the Starlink-side LAN.
- If the router or dish endpoint is unreachable, the bridge reports that device separately instead of inventing readings.
- The local Starlink API is unauthenticated on the LAN; this bridge adds a random bearer token to its own HTTP endpoint. Keep it on localhost and use Tailscale for remote access.
- No Starlink credentials, Wi-Fi passwords, or network passwords are collected.
