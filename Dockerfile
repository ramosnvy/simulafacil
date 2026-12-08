# syntax=docker/dockerfile:1

# ---------- Estágio 1: build da SPA ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY . .
ARG GITHUB_SHA=docker
ENV GITHUB_SHA=${GITHUB_SHA}
RUN npm run build

# ---------- Estágio 2: servidor estático ----------
# nginx sem privilégios (porta 8080, usuário não-root)
FROM nginxinc/nginx-unprivileged:1.31-alpine AS runtime
LABEL org.opencontainers.image.title="SimulaFácil" \
      org.opencontainers.image.description="Simuladores financeiros (SPA React)" \
      org.opencontainers.image.source="https://github.com/ramosnvy/simulafacil"
# Aplica as correções de segurança já publicadas pelo Alpine (a imagem
# base pode estar alguns dias atrás) e remove o curl, que não é usado.
# APK_CACHE_BUST muda todo dia no CI: sem ele, o cache do Actions reaproveita
# esta camada e as correções novas do Alpine nunca são aplicadas.
ARG APK_CACHE_BUST=manual
USER root
RUN echo "apk upgrade em ${APK_CACHE_BUST}" && apk upgrade --no-cache && apk del --no-cache curl
USER 101
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/version.json >/dev/null || exit 1
