# Dockerfile with Multi-Stage (base, builder, migrate and runner) Build

FROM node:24-alpine AS base

WORKDIR /app

RUN corepack enable && corepack prepare pnpm@10.23.0 --activate

FROM base AS builder

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm prisma generate --config prisma7.config.ts

RUN pnpm build

# imagem one-shot para aplicar migrations (e seed) - precisa do CLI do Prisma (devDependency)
FROM builder AS migrate

ENV PATH=/app/node_modules/.bin:$PATH

USER node

ENTRYPOINT ["prisma"]

CMD ["migrate", "deploy", "--config", "prisma7.config.ts"]

FROM base AS runner

ENV NODE_ENV=production

COPY package.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile --prod

# Copy compiled application (inclui o Prisma Client em dist/generated)
COPY --from=builder --chown=node:node /app/dist ./dist

# limitando as permissões - com usuário node
USER node

EXPOSE 3333

CMD ["node", "dist/src/main.js"]
