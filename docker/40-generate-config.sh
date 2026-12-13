#!/bin/sh
# Runs automatically at container start (nginx image runs /docker-entrypoint.d/*.sh).
# Writes config.js from environment variables so settings change without rebuilding the image.
set -eu

OUT="${CONFIG_OUT:-/usr/share/nginx/html/config.js}"

# Escape a value for a JavaScript double-quoted string
esc() { printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' | tr -d '\r\n'; }

# kv NAME "default"  -> uses $NAME if set and not empty, otherwise the default
kv() {
  eval "val=\${$1-}"
  [ -n "$val" ] || val="$2"
  printf '  %s: "%s",\n' "$1" "$(esc "$val")"
}

{
  echo "// Generated at container start: $(date -u +%Y-%m-%dT%H:%M:%SZ). Do not edit inside the container."
  echo "window.SITE_CONFIG = {"
  kv SITE_NAME         "DhargunTech"
  kv SITE_SUFFIX       "Consultant"
  kv PAGE_TITLE        "DhargunTech Consultant | Managed cloud, application, and DevOps services"
  kv META_DESCRIPTION  "Application managed services, multi-cloud infrastructure management for Azure, AWS, and GCP, and DevOps operations: automation, monitoring, alerting, and observability."
  kv HERO_TITLE        "Your cloud, apps, and pipelines —"
  kv HERO_HIGHLIGHT    "run reliably, every day."
  kv HERO_SUBTITLE     "We manage your applications, multi-cloud infrastructure, and DevOps operations, so your team ships features instead of fighting incidents."
  kv HERO_CTA_TEXT     "Get a free cloud health check →"
  kv NAV_CTA_TEXT      "Book a free assessment"
  kv AVAILABILITY_TEXT "Accepting new managed-service clients"
  kv FOOTER_TAGLINE    "Application · Cloud infrastructure · DevOps operations"
  kv CONTACT_EMAIL     "hello@dharguntech.com"
  kv CONTACT_PHONE     ""
  kv WHATSAPP_NUMBER   ""
  kv LINKEDIN_URL      ""
  kv LOCATION          "Jaipur, India · Serving clients worldwide"
  kv PRIMARY_COLOR     "#22d3ee"
  kv SECONDARY_COLOR   "#a78bfa"
  kv SHOW_CONSOLE_DEMO "true"
  kv GA_MEASUREMENT_ID ""
  echo "};"
} > "$OUT"

echo "40-generate-config.sh: wrote $OUT"
