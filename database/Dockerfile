FROM mysql:latest

# Copy SQL init scripts
COPY init-scripts/ /docker-entrypoint-initdb.d/

# Set development defaults (override via docker-compose/.env)
ENV MYSQL_ROOT_PASSWORD=change_me_in_env
ENV MYSQL_DATABASE=ecommerce

# Expose MySQL port
EXPOSE 3306
