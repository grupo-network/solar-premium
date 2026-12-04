#!/bin/sh
set -e

mkdir -p /app/storage/framework/cache/data \
    /app/storage/framework/sessions \
    /app/storage/framework/views \
    /app/storage/logs \
    /app/bootstrap/cache

rm -f /app/public/hot

# Gera caches otimizados com as env vars de produção do container
if [ -n "$APP_KEY" ]; then
    php /app/artisan config:cache --no-interaction || true
    php /app/artisan route:cache --no-interaction || true
    php /app/artisan event:cache --no-interaction || true
fi

# Opcional: executar migrations automaticamente se RUN_MIGRATIONS=true
if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
    php /app/artisan migrate --force --no-interaction
fi

exec frankenphp run --config /etc/caddy/Caddyfile --adapter caddyfile
