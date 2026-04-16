# Niro Kakao Setup

## Files

- `index.html`
  Minimal landing, 3-step wizard, compact results shell
- `niro.css`
  Mobile-first visual styling
- `niro-app.js`
  Kakao loading, search orchestration, ranking, itinerary, map, and UI logic
- `server.js`
  Tiny local server for static files plus safe Kakao JavaScript key injection

## Environment Variables

- `NIRO_KAKAO_JAVASCRIPT_KEY`
  Required. Kakao JavaScript key for the Maps JavaScript SDK
- `PORT`
  Optional. Defaults to `3000`

This implementation uses the **Kakao Maps JavaScript SDK** and `services.Places()` in the browser.
It does **not** use the Kakao Local REST API right now, so no REST API key is exposed to the frontend.

## Kakao Developer Setup

1. Create or open your Kakao app in Kakao Developers.
2. Enable the **Kakao Map** product.
3. Register your local site origin.
   - Example: `http://localhost:3000`
4. Copy the app's **JavaScript key**.

## Run Locally

### PowerShell

```powershell
$env:NIRO_KAKAO_JAVASCRIPT_KEY="YOUR_KAKAO_JAVASCRIPT_KEY"
node .\server.js
```

Then open:

```text
http://localhost:3000
```

Optional custom port:

```powershell
$env:PORT="4173"
$env:NIRO_KAKAO_JAVASCRIPT_KEY="YOUR_KAKAO_JAVASCRIPT_KEY"
node .\server.js
```

## Architecture

- The UI is split into `index.html`, `niro.css`, and `niro-app.js` so the step flow stays simple and the search logic stays maintainable.
- `server.js` injects `NIRO_KAKAO_JAVASCRIPT_KEY` at runtime through `/app-config.js`, so the key is not hardcoded in client files.
- The browser loads Kakao Maps only when needed and uses `services.Places()` for nearby place search.

## Recommendation Pipeline

1. The user selects neighborhood, time bucket, and vibe.
2. Niro anchors around a fixed center for Hongdae, Itaewon, or Myeongdong.
3. It runs a mix of Kakao category search and keyword search based on the selected vibe.
4. Candidates are normalized into one internal shape.
5. Each candidate is scored using:
   - vibe-category fit
   - distance from the neighborhood anchor
   - time-bucket fit
   - simple itinerary usefulness
   - category diversity
   - duplicate avoidance
6. Niro selects 3 final cards and builds a lightweight 2 to 4 stop itinerary.
7. The selected places are rendered on the Kakao map with linked card-marker focus behavior.

## Fallback Behavior

If the first search set is weak, Niro:

1. Expands the search radius
2. Broadens category coverage
3. Adds wider keyword searches
4. Relaxes diversity constraints slightly when filling the final set

When this happens, the UI shows:

> We found a lighter set of nearby picks for this moment.

## Security Notes

- Only the Kakao JavaScript key is used in the browser.
- `server.js` reads the key from `process.env.NIRO_KAKAO_JAVASCRIPT_KEY` and exposes it through `/app-config.js`.
- If you later add Kakao Local REST API calls, keep them behind a backend or serverless proxy and read the REST key from server-side environment variables only.
