# syntax=docker/dockerfile:1
# The default (last) stage is the local trial image: it runs the Next.js
# development server because production mode requires HTTPS, Cloudflare
# Turnstile, and authenticated SMTP. The `production` target is used by the
# stakeholder preview (compose.tunnel.yaml), which supplies those.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
# Build tools are only used if better-sqlite3 has no prebuilt binary for this platform.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
ENV NEXT_TELEMETRY_DISABLED=1
COPY . .
RUN NODE_ENV=production npm run build

FROM node:22-bookworm-slim AS production
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    DATABASE_PATH=/app/data/empatia.sqlite
WORKDIR /app
COPY --from=build --chown=node:node /app ./
RUN mkdir -p data && chown node:node /app/data
USER node
EXPOSE 3000
CMD ["npm", "start"]

FROM node:22-bookworm-slim
ENV NODE_ENV=development \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    DATABASE_PATH=/app/data/empatia.sqlite
WORKDIR /app
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node . .
RUN mkdir -p data .next && chown node:node /app /app/data /app/.next
USER node
EXPOSE 3000
CMD ["npm", "run", "dev"]
