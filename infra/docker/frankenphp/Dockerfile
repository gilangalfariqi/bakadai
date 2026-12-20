# Stage 1: PHP Dependencies & Generate TypeScript/Wayfinder Contracts
FROM dunglas/frankenphp:1-php8.4-alpine AS php-builder
RUN install-php-extensions pdo_pgsql pgsql redis gd intl zip bcmath pcntl
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --optimize-autoloader --no-interaction --no-scripts

COPY . .
RUN php artisan package:discover --ansi \
 && php artisan typescript:transform \
 && php artisan wayfinder:generate

# Stage 2: Build Frontend Assets (Inertia v2 + React 19 + Vite 6)
FROM node:22-alpine AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY --from=php-builder /app/resources ./resources
COPY --from=php-builder /app/public ./public
COPY vite.config.ts tsconfig.json ./
RUN npm run build

# Stage 3: Production FrankenPHP (Go + Caddy + PHP 8.4)
FROM dunglas/frankenphp:1-php8.4-alpine AS production
RUN install-php-extensions pdo_pgsql pgsql redis gd intl zip bcmath pcntl opcache

WORKDIR /app
COPY --from=php-builder /app ./
COPY --from=frontend /app/public/build ./public/build
RUN chown -R www-data:www-data storage bootstrap/cache

EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD php -r "exit(@file_get_contents('http://127.0.0.1:8000/up') === false ? 1 : 0);"

CMD ["php", "artisan", "octane:frankenphp", "--host=0.0.0.0", "--port=8000", "--workers=4", "--max-requests=500"]
