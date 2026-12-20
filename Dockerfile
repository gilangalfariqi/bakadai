# Stage 1: Build Frontend Assets (React 19 + Inertia v2 + Tailwind CSS v4)
FROM node:22-alpine AS frontend

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY resources ./resources
COPY public ./public
COPY vite.config.js tsconfig.json ./
RUN npm run build

# Stage 2: Production Runtime (PHP 8.4 + FrankenPHP)
FROM dunglas/frankenphp:1-php8.4

WORKDIR /app

# Install required PHP extensions for Laravel 12 + PostgreSQL + Barcode/Excel
RUN install-php-extensions \
    pdo_pgsql \
    pgsql \
    pdo_sqlite \
    intl \
    bcmath \
    zip \
    gd \
    opcache \
    pcntl

# Copy Composer from official image
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Copy composer files and install production PHP dependencies
COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --no-progress \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# Copy application source & built Vite assets
COPY . .
COPY --from=frontend /app/public/build ./public/build

# Run Laravel package discovery & set writable permissions
RUN php artisan package:discover --ansi \
    && chmod +x /app/docker/render-start.sh \
    && mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

ENV SERVER_NAME=:8080
ENV PORT=8080
EXPOSE 8080

CMD ["/app/docker/render-start.sh"]
