FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
# FUNCTION_TARGET and FUNCTION_SIGNATURE_TYPE select the entry point (api, onEvent, ...) at deployment.
CMD ["npx", "functions-framework", "--source=src/handler.mjs"]
