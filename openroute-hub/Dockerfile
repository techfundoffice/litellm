# Custom LiteLLM image: official v1.106.12 runtime + dashboard rebuilt with the Free AI Hub page.
# Build:  docker build -t litellm-openroute:v1.106.12-hub openroute-hub/
ARG LITELLM_TAG=v1.106.12

FROM node:24.19.0-bookworm AS ui
ARG LITELLM_TAG
WORKDIR /src
RUN git clone --depth 1 --branch ${LITELLM_TAG} https://github.com/BerriAI/litellm.git .
COPY overlay/ /src/
COPY apply_patch.py /tmp/apply_patch.py
RUN python3 /tmp/apply_patch.py /src/ui/litellm-dashboard
WORKDIR /src/ui/litellm-dashboard
ENV NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=6144
RUN npm ci --no-audit --no-fund && npm run build && test -f out/free-ai-hub/index.html

FROM ghcr.io/berriai/litellm:${LITELLM_TAG}
ARG OUT=/app/.venv/lib/python3.13/site-packages/litellm/proxy/_experimental/out
RUN rm -rf ${OUT} && mkdir -p ${OUT}
COPY --from=ui /src/ui/litellm-dashboard/out/ ${OUT}/
LABEL org.opencontainers.image.source="https://github.com/techfundoffice/litellm" \
      org.opencontainers.image.description="LiteLLM v1.106.12 + Free AI Hub dashboard page"
