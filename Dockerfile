# Gebruik een officiële Node.js runtime als basis
FROM node:20-alpine AS base

# Fase 1: Afhankelijkheden installeren
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Fase 2: Bouwen van de applicatie
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js verzamelt anonieme telemetrie data. Schakel dit uit tijdens het bouwen.
ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Fase 3: Productie image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Stel de juiste permissies in voor de prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Kopieer de build output
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
