# Stage 1: Instala todas as dependências (incluindo devDependencies para gerar o Prisma Client)
FROM oven/bun:1-alpine AS deps
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Stage 2: Instala apenas dependências de produção para a imagem final
FROM oven/bun:1-alpine AS prod-deps
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# Stage 3: Gera o Prisma Client e prepara o código da aplicação
FROM oven/bun:1-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY package.json bun.lock tsconfig.json prisma7.config.ts ./
COPY prisma ./prisma
COPY src ./src

RUN bunx prisma generate --config prisma7.config.ts

# Stage 4: Imagem final enxuta de produção (multi-stage)
FROM oven/bun:1-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/prisma7.config.ts ./prisma7.config.ts
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src ./src

COPY --from=builder /app/src/generated ./src/generated
COPY entrypoint.sh ./entrypoint.sh

RUN chown -R bun:bun /app
USER bun

EXPOSE 3000

ENTRYPOINT ["./entrypoint.sh"]
