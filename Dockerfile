FROM node:20-slim AS base
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

COPY . .

FROM base AS dev
ENV NODE_ENV=development
CMD ["pnpm", "dev"]

FROM base AS prod
RUN pnpm build
ENV NODE_ENV=production
CMD ["pnpm", "start"]
