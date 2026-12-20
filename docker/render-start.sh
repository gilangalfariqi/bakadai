#!/usr/bin/env sh
set -e

cd /app

# Ensure runtime directories exist
mkdir -p storage/framework/cache storage/framework/sessions storage/framework/views storage/logs bootstrap/cache

# Symlink public storage if not present
php artisan storage:link || true

# Cache config, routes, and views for production speed
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run database migrations safely
php artisan migrate --force

# Optional one-time demo seed when SEED_DEMO_ON_DEPLOY=true
if [ "${SEED_DEMO_ON_DEPLOY:-false}" = "true" ]; then
    php artisan db:seed --force
fi

# Start FrankenPHP web server bound to Render's dynamic $PORT
exec frankenphp php-server --listen ":${PORT:-8080}" --root /app/public
