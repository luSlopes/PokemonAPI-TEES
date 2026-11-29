#!/bin/sh
set -e

echo ">> Executando migrations do Prisma..."
bunx prisma migrate deploy --config prisma7.config.ts

echo ">> Iniciando a API..."
exec bun run start
