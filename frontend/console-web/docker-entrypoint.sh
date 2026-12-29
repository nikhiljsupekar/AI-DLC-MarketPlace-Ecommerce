#!/bin/sh
# Writes the configuration of the environment next to the static files; nothing secret is passed (the API address and the public sign-in settings only).
cat > /usr/share/nginx/html/config.js <<CONFIG
window.__CONFIG__ = {
  apiBaseUrl: "${API_BASE_URL}",
  identityBaseUrl: "${IDENTITY_BASE_URL}",
  identityApiKey: "${IDENTITY_API_KEY}",
  signInUrl: "${SIGN_IN_URL}",
  currency: "${CURRENCY}"
};
CONFIG
exec nginx -g 'daemon off;'
