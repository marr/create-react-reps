# Pi Durable web chat host (UE-2 spike)

Sidecar HTTP adapter: **AG-UI `POST /api/chat`** → `@earendil-works/pi-durable` (faux model) → inline json-render body → SSE back to the TanStack client.

## Verify

```bash
cd template/pi-host && npm install
npm run one-turn -- "build a project panel"
npm run serve
```

In another terminal:

```bash
cd template
npm run dev:pi-chat   # Vite with proxy to pi-host
# open /chat, send a message — transcript is committed in Pi MemoryStorage first
```

Health: `GET http://127.0.0.1:5190/health`

## Notes

- Uses **fauxProvider** — no API keys; assistant text matches the Vite mock JSONL shape.
- Not yet using `chat.uiSpec` documents or live `watch()` streaming (phase 2).
- Default port `5190` (`PI_HOST_PORT`).