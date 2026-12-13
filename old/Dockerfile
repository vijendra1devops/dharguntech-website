# DhargunTech Consultant — static website
# Runs as non-root nginx on port 8080
FROM nginxinc/nginx-unprivileged:1.27-alpine

LABEL org.opencontainers.image.title="dharguntech-website" \
      org.opencontainers.image.description="Marketing website for DhargunTech Consultant" \
      org.opencontainers.image.licenses="Proprietary"

# Replace default server config
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

# Site content (add any images/assets alongside index.html)
COPY --chown=nginx:nginx index.html /usr/share/nginx/html/index.html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

USER nginx
CMD ["nginx", "-g", "daemon off;"]
