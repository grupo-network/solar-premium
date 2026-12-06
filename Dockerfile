# =====================================================================
# Solar Premium EPC — Production Container Image (VPS / Docker / Coolify)
# Runtime: FrankenPHP + PHP 8.5 + PostgreSQL (Supabase) + Cloudflare R2
# =====================================================================

FROM dunglas/frankenphp:1-php8.5 AS builder

WORKDIR /app

# Dependencias de build (PHP extensions + Node.js 22 para Vite/React + Composer)
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    unzip \
    curl \
    ca-certificates \
    gnupg \
    && mkdir -p /etc/apt/keyrings \
    && curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key \
       | gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg \
    && echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" \
       > /etc/apt/sources.list.d/nodesource.list \
    && apt-get update && apt-get install -y --no-install-recommends nodejs \
    && install-php-extensions pdo_pgsql pgsql gd bcmath intl zip opcache \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# 1. Instalar dependencias PHP (incluindo adapter S3/R2 da Flysystem)
COPY composer.json composer.lock ./
RUN composer install \
        --no-dev \
        --no-interaction \
        --no-scripts \
        --prefer-dist \
        --optimize-autoloader \
    && composer require league/flysystem-aws-s3-v3:^3.0 \
        --no-interaction \
        --no-scripts \
        --update-no-dev \
        --optimize-autoloader

# 2. Copiar codigo da aplicacao e compilar frontend React + Inertia + Wayfinder
COPY . .

RUN mkdir -p storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        bootstrap/cache \
    && cp .env.example .env \
    && php artisan key:generate --force \
    && php artisan package:discover --ansi \
    && npm install --no-audit --no-fund \
    && npm run build \
    && php artisan view:cache --no-interaction \
    && rm -rf node_modules .env public/hot

# =====================================================================
# Imagem final enxuta para execucao em producao na VPS
# =====================================================================
FROM dunglas/frankenphp:1-php8.5 AS runtime

ARG APP_VERSION=""
ARG APP_COMMIT=""
ARG GITHUB_REPOSITORY="grupo-network/solar-premium"

WORKDIR /app

RUN install-php-extensions pdo_pgsql pgsql gd bcmath intl zip opcache \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"

COPY docker/php.ini "$PHP_INI_DIR/conf.d/99-solar-premium.ini"
COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY docker/entrypoint.sh /usr/local/bin/solar-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/solar-entrypoint.sh \
    && chmod +x /usr/local/bin/solar-entrypoint.sh

COPY --from=builder /app /app

RUN mkdir -p storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/views \
        storage/logs \
        storage/app/private \
        storage/app/public \
        bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

ENV APP_ENV=production \
    APP_DEBUG=false \
    APP_VERSION=${APP_VERSION} \
    APP_COMMIT=${APP_COMMIT} \
    GITHUB_REPOSITORY=${GITHUB_REPOSITORY} \
    TELESCOPE_ENABLED=false \
    LOG_CHANNEL=stderr \
    SESSION_DRIVER=cookie \
    CACHE_STORE=file \
    QUEUE_CONNECTION=database \
    FILESYSTEM_UPLOADS_DISK=r2 \
    SERVER_NAME=:80 \
    PORT=80

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD php -r "exit(@file_get_contents('http://127.0.0.1:'.(getenv('PORT')?:'80').'/up') === false ? 1 : 0);"

ENTRYPOINT ["/usr/local/bin/solar-entrypoint.sh"]
