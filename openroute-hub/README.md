# openroute-hub: LiteLLM v1.106.12 + "Free AI Hub" dashboard page

This folder is an overlay on top of the upstream tag **BerriAI/litellm v1.106.12**
(commit c6dd3dd3288dc52c24f2ecf028a3ab9bc8057854). This branch lives in the fork, but the fork's
branches don't include that tag, so the Dockerfile clones the tag and applies the overlay.

It adds a "Free AI Hub" page to the admin UI (`/litellm/ui/free-ai-hub/` on openroute.cloudcomputerai.com):
a rebuild of the free-ai-inference-hub dashboard (dotted globe, time-to-compute panel, network cards,
traffic log, stats) backed by LiteLLM:

- Model list: `/v1/models` and `/model/info` for `free-*` models and the `free-auto` group.
- Test chat/probe: `/v1/chat/completions` on `free-auto`, with `fallbacks: ["openrouter/free"]`.
- Key spend: `/key/list?key_alias=free-ai-inference-hub` (admins only).
- Every call uses the signed-in UI session token. The master key is never in browser code.

Files:
- `overlay/ui/litellm-dashboard/src/app/(dashboard)/free-ai-hub/`: the page.
- `apply_patch.py`: adds the nav entry, page description and legacy route.
- `Dockerfile`: builds the UI and bakes it into `ghcr.io/berriai/litellm:v1.106.12`.

Build: `docker build -t litellm-openroute:v1.106.12-hub openroute-hub/`

The globe points come from Natural Earth 1:110m land (public domain).
