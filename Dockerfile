# ---- Stage 1: build the static site with Node ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Vite bakes these into the JavaScript at build time (the browser can't read server env vars).
ARG VITE_API_BASE_URL=http://localhost:8080/api/v1
ARG VITE_APP_NAME=LendMe
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_APP_NAME=$VITE_APP_NAME
RUN npm run build

# ---- Stage 2: serve the built files with nginx (no Node at runtime) ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
