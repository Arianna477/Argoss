FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY . .
RUN npm ci && DIRECT_URL=postgresql://localhost/postgres npm run db:generate && npm run build
FROM node:24-bookworm-slim AS api
WORKDIR /app
COPY --from=build /app /app
USER node
ENV NODE_ENV=production PORT=3000 AUTH_MODE=supabase
HEALTHCHECK CMD node -e "fetch('http://127.0.0.1:3000/api/v1/health').then(r=>process.exit(r.ok?0:1))"
CMD ["node","--import","tsx","apps/api/src/server.ts"]
FROM nginxinc/nginx-unprivileged:stable-alpine AS web
COPY infra/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
HEALTHCHECK CMD wget -qO- http://127.0.0.1:8080/ || exit 1
