FROM node:20-bookworm-slim

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json tsconfig.base.json ./
COPY packages ./packages
COPY services ./services

RUN npm ci --omit=dev --workspace services/api --workspace packages/shared --include-workspace-root

EXPOSE 3000

CMD ["npm", "run", "api:start"]

