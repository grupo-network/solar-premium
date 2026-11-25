#!/bin/sh
set -e

mkdir -p /app/storage/framework/cache/data \
    /app/storage/framework/sessions \
    /app/storage/framework/views \
    /app/storage/logs \
    /app/bootstrap/cache

# Limpa caches de config antigos e gera caches otimizados com as env vars da Vercel
if [ -n "$APP_KEY" ]; then
    php /app/artisan config:cache --no-interaction || true
    php /app/artisan route:cache --no-interaction || true
    php /app/artisan view:cache --no-interaction || true
fi

exec frankenphp run --config /etc/caddy/Caddyfile --adapter caddyfile
