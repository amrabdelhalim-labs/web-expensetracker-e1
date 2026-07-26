FROM node:24-bookworm-slim AS node-runtime

FROM node-runtime AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS builder
COPY . .
RUN npm run build
RUN npm prune --omit=dev

# MongoDB's official Noble image publishes native linux/amd64 and linux/arm64
# variants. Node is copied from its official multi-platform image so the final
# image contains both services without depending on an external database.
FROM mongo:8.0.28-noble AS runtime

COPY --from=node-runtime /usr/local/ /usr/local/

ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    MONGODB_URL=mongodb://127.0.0.1:27017/expenses \
    JWT_EXPIRATION=30d

WORKDIR /app

COPY --from=builder --chown=mongodb:mongodb /app/.next ./.next
COPY --from=builder --chown=mongodb:mongodb /app/messages ./messages
COPY --from=builder --chown=mongodb:mongodb /app/node_modules ./node_modules
COPY --from=builder --chown=mongodb:mongodb /app/public ./public
COPY --from=builder --chown=mongodb:mongodb /app/package.json ./package.json
COPY docker/demo-entrypoint.sh /usr/local/bin/demo-entrypoint.sh

RUN chmod 0755 /usr/local/bin/demo-entrypoint.sh \
    && mkdir -p /data/db \
    && chown -R mongodb:mongodb /data/db /app

EXPOSE 3000

HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=6 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/en/login').then((response) => process.exit(response.ok ? 0 : 1)).catch(() => process.exit(1))"]

ENTRYPOINT ["/usr/local/bin/demo-entrypoint.sh"]
