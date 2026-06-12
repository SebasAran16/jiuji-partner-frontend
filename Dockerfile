FROM node:20-slim AS base
WORKDIR /app

RUN apt-get update && apt-get install -y dumb-init && rm -rf /var/lib/apt/lists/*

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

FROM base AS dev
ENV NODE_ENV=development
RUN chmod +x /app/docker/scripts/run_development.sh
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["sh", "/app/docker/scripts/run_development.sh"]

FROM base AS prod
RUN pnpm build
ENV NODE_ENV=production
RUN chmod +x /app/docker/scripts/run.sh
ENTRYPOINT ["/usr/bin/dumb-init", "--"]
CMD ["sh", "/app/docker/scripts/run.sh"]
