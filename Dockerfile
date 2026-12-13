FROM node:20-slim
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app

COPY server/package.json server/package-lock.json server/
COPY client/package.json client/package-lock.json client/
RUN cd server && npm ci && cd ../client && npm ci

COPY . .
RUN cd server && npx prisma generate && npm run build && cd ../client && npm run build

ENV NODE_ENV=production
EXPOSE 5000
CMD ["sh", "-c", "cd server && npx prisma migrate deploy && npx tsx prisma/seed.ts && node dist/index.js"]
