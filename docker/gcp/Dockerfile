# Multi-stage production Dockerfile for KIRIMIN (ProjectSend v2)
# Optimized for low-RAM VPS such as GCP Always Free e2-micro (1 GB RAM + swap).

# Stage 1: Install PHP production dependencies
FROM composer:2 AS vendor
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --no-progress \
    --no-scripts \
    --prefer-dist \
    --ignore-platform-reqs

# Stage 2: Build frontend assets with Vite
FROM node:22-alpine AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY resources/ resources/
COPY public/ public/
COPY vite.config.js tsconfig.json components.json ./
RUN NODE_OPTIONS="--max-old-space-size=1024" npm run build

# Stage 3: Single-container runtime (nginx + php-fpm + queue worker + scheduler)
FROM php:8.4-fpm-alpine

ARG PHP_MIN_VERSION=8.4.28
RUN php -r 'exit(version_compare(PHP_VERSION, getenv("PHP_MIN_VERSION"), ">=") ? 0 : 1);' \
    || { echo "PHP $(php -r 'echo PHP_VERSION;') is below ${PHP_MIN_VERSION}" >&2; exit 1; }

RUN apk add --no-cache \
        nginx \
        supervisor \
        su-exec \
        icu-dev \
        libzip-dev \
        libpng-dev \
        libjpeg-turbo-dev \
        libwebp-dev \
        freetype-dev \
        linux-headers \
        openldap-dev \
        $PHPIZE_DEPS \
    && docker-php-ext-configure gd --with-jpeg --with-webp --with-freetype \
    && docker-php-ext-install -j"$(nproc)" \
        bcmath \
        pdo_mysql \
        intl \
        zip \
        gd \
        ldap \
        pcntl \
        opcache \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apk del $PHPIZE_DEPS \
    && rm -rf /tmp/pear

RUN delgroup www-data 2>/dev/null || true \
    && deluser www-data 2>/dev/null || true \
    && addgroup -g 1000 www-data \
    && adduser -D -H -u 1000 -G www-data www-data

RUN sed -i 's/^user nginx;/user www-data;/' /etc/nginx/nginx.conf \
    && chown -R www-data:www-data /var/lib/nginx \
    && sed -i -e 's#^error_log .*#error_log /dev/stderr warn;#' \
              -e 's#^\(\s*\)access_log .*#\1access_log /dev/stdout main;#' \
              /etc/nginx/nginx.conf

COPY docker/production/php.ini          /usr/local/etc/php/conf.d/projectsend.ini
COPY docker/gcp/www-pool.conf           /usr/local/etc/php-fpm.d/zz-www-pool.conf
COPY docker/production/nginx.conf       /etc/nginx/http.d/default.conf
COPY docker/production/supervisord.conf /etc/supervisord.conf
COPY docker/production/entrypoint.sh    /usr/local/bin/projectsend-entrypoint
RUN chmod +x /usr/local/bin/projectsend-entrypoint

WORKDIR /var/www/html

COPY --chown=www-data:www-data . /var/www/html/
COPY --from=vendor   --chown=www-data:www-data /app/vendor       /var/www/html/vendor
COPY --from=frontend --chown=www-data:www-data /app/public/build /var/www/html/public/build

RUN php artisan package:discover --ansi \
    && mkdir -p storage/app/files storage/framework/cache storage/framework/sessions \
                storage/framework/views storage/logs bootstrap/cache /run/nginx \
    && chown -R www-data:www-data storage bootstrap/cache /var/www/html \
    && chmod -R u+rwX storage bootstrap/cache \
    && chmod 755 /var/www/html

VOLUME ["/var/www/html/storage"]

ENV PROJECTSEND_IMAGE=1
ENV APP_NAME=KIRIMIN
ENV APP_ENV=production
ENV APP_DEBUG=false

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
    CMD wget -qO- http://127.0.0.1/up >/dev/null 2>&1 || exit 1

ENTRYPOINT ["projectsend-entrypoint"]
CMD ["supervisord", "-c", "/etc/supervisord.conf"]
