FROM php:8.2-cli

ENV COMPOSER_ALLOW_SUPERUSER=1

RUN apt-get update \
 && apt-get install -y --no-install-recommends git unzip zip curl libzip-dev libssl-dev libbrotli-dev pkg-config \
 && docker-php-ext-install pdo_mysql \
 && pecl install swoole \
 && docker-php-ext-enable swoole \
 && curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer \
 && apt-get clean \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /var/www

COPY composer.json composer.lock* ./
RUN composer install --no-dev --no-interaction --prefer-dist || true

COPY . .

RUN composer install --no-dev --no-interaction --prefer-dist

EXPOSE 8080

CMD ["php", "swoole-server.php"]
