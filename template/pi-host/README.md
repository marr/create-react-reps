# Pi Durable web chat host (UE-2 spike)

Sidecar HTTP adapter: **AG-UI `POST /api/chat`** → `@earendil-works/pi-durable` (faux or **pi-ai**) → inline json-render body → SSE back to the TanStack client.

Generation uses `chatCatalog.prompt({ mode: "inline" })` from `@phmt/chat-catalog` so the model matches the browser registry vocabulary.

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

Health: `GET http://127.0.0.1:5190/health` → `{ ok, backend, inference: "faux" | "pi-ai" }`

## Model / inference env

| Variable | Purpose |
| --- | --- |
| `PI_USE_FAUX` | `1` / `true` forces **fauxProvider** (default when keys or model env missing). `0` / `false` requires real pi-ai config. |
| `PI_MODEL_PROVIDER` | pi-ai provider id (e.g. `openai`, `anthropic`, `cloudflare-ai-gateway`) |
| `PI_MODEL_ID` | Model id within that provider (e.g. `gpt-4o-mini`, `claude-sonnet-4-5`) |
| `PI_HOST_PORT` | HTTP listen port (default `5190`) |

Provider API keys follow [pi-ai environment variables](https://www.npmjs.com/package/@earendil-works/pi-ai) for the chosen `PI_MODEL_PROVIDER`, for example:

- OpenAI: `OPENAI_API_KEY`
- Anthropic: `ANTHROPIC_API_KEY`
- Cloudflare AI Gateway: `CLOUDFLARE_API_KEY`, `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_GATEWAY_ID` — set `PI_MODEL_PROVIDER=cloudflare-ai-gateway` and a gateway-backed `PI_MODEL_ID` from the pi-ai catalog (no Worker deploy required for local pi-host).

With credentials set and both model vars defined, pi-host uses **real** `pi.generation` (Harness `streamSimple` via registered providers). Offline CI and `pnpm pi:one-turn` stay on faux when keys are absent.

## Notes

- SSE still **chunks after commit** (not live `watch()` yet) — intentional UE-2 scope.
- Default port `5190` (`PI_HOST_PORT`).