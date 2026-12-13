# DhargunTech Consultant — static website
# Non-root nginx on port 8080. Settings come from environment variables at start-up.
FROM nginxinc/nginx-unprivileged:1.27-alpine

LABEL org.opencontainers.image.title="dharguntech-website" \
      org.opencontainers.image.description="Marketing website for DhargunTech Consultant"

USER root

COPY docker/nginx.conf               /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf    /etc/nginx/security-headers.conf
COPY docker/40-generate-config.sh    /docker-entrypoint.d/40-generate-config.sh
COPY site/                           /usr/share/nginx/html/

# Strip Windows line endings (files edited on Windows), make the script executable,
# and let the nginx user rewrite config.js at start-up
RUN sed -i 's/\r$//' /docker-entrypoint.d/40-generate-config.sh \
 && chmod 755 /docker-entrypoint.d/40-generate-config.sh \
 && chown -R nginx:nginx /usr/share/nginx/html

USER nginx
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
