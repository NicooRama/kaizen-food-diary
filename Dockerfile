# Stage 1: build de cliente y server
FROM node:22-alpine AS builder
WORKDIR /app

COPY client/package.json client/package-lock.json ./client/
RUN cd client && npm ci --legacy-peer-deps --no-audit --no-fund
COPY server/package.json server/package-lock.json ./server/
RUN cd server && npm ci --legacy-peer-deps --no-audit --no-fund

COPY client ./client
COPY server ./server

ARG VITE_AUTH0_DOMAIN
ARG VITE_AUTH0_CLIENT_ID
ARG VITE_AUTH0_AUDIENCE
ENV VITE_AUTH0_DOMAIN=$VITE_AUTH0_DOMAIN \
    VITE_AUTH0_CLIENT_ID=$VITE_AUTH0_CLIENT_ID \
    VITE_AUTH0_AUDIENCE=$VITE_AUTH0_AUDIENCE
RUN cd client && npm run build
RUN cd server && npm run build

# Stage 2: producción. El server sirve la API y el cliente compilado.
FROM node:22-alpine AS production
WORKDIR /app
COPY --from=builder /app/server/package.json /app/server/package-lock.json ./server/
RUN cd server && npm ci --omit=dev --legacy-peer-deps --no-audit --no-fund --ignore-scripts
COPY --from=builder /app/server/dist ./server/dist
COPY --from=builder /app/client/dist ./client/dist
WORKDIR /app/server
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "dist/app.js"]
