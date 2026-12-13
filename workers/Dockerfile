FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --include=dev
COPY tsconfig.json ./
COPY workers ./workers
COPY lib ./lib
COPY locales ./locales
COPY config ./config
USER node
ENV WORKER_MODE=external
CMD ["npm","run","worker"]
