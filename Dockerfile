# syntax=docker/dockerfile:1
# Local trial image. It runs the Next.js development server because production
# mode requires HTTPS, Cloudflare Turnstile, and authenticated SMTP.

FROM node:22-bookworm-slim AS deps
WORKDIR /app
# Build tools are only used if better-sqlite3 has no prebuilt binary for this platform.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci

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
