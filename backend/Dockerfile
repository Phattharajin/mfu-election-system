# ---------- Stage 1: deps ----------
FROM node:20-bookworm-slim AS deps
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

# ---------- Stage 2: runtime ----------
FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=8020
# (Don’t bake secrets into image, keep them in .env)

# small tools
RUN apt-get update && apt-get install -y --no-install-recommends dumb-init ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

# copy node_modules and source
COPY --from=deps /app/node_modules ./node_modules
COPY . .

EXPOSE 8020

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8020/api/v1/healthz || exit 1

CMD ["dumb-init", "node", "-r", "dotenv/config", "server.js"]
