FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev && mkdir -p storage/audio/uploads

FROM node:22-slim
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app ./
USER node
EXPOSE 3000
# Migrations are safe to repeat; the seed only adds what is missing.
CMD ["sh", "-c", "npx prisma migrate deploy && npm run db:seed && npx next start -p ${PORT:-3000}"]
