# Image of the scheduled Cloud Run job: the same Playwright probes that the pipeline runs. Built and pushed by qa-synthetic.yml; the image tag is passed to Terraform as TF_VAR_container_image.
FROM mcr.microsoft.com/playwright:v1.64.1-noble
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY canary ./canary
COPY tests ./tests
COPY playwright.config.mjs ./
CMD ["npx", "playwright", "test", "--reporter=list"]
