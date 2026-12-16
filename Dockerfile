FROM php:8.4-apache
RUN docker-php-ext-install pdo_mysql \
    && cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && sed -i 's|/var/www/html|/app/public|g; s/:80>/:8080>/' /etc/apache2/sites-available/000-default.conf \
    && echo 'Listen 8080' > /etc/apache2/ports.conf \
    && printf '<Directory /app/public>\nOptions -Indexes\nRequire all granted\n</Directory>\n' >> /etc/apache2/apache2.conf
WORKDIR /app
COPY public public
COPY src src
COPY database database
COPY iniciar.php .
EXPOSE 8080
CMD ["sh", "-c", "php iniciar.php && exec apache2-foreground"]
