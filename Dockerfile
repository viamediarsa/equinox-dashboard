FROM node:26-alpine AS build-stage

WORKDIR /app

COPY package*.json ./
RUN npm install
COPY . .

# Optional build-time values: branding (viamedia | mtn, else detected from the hostname) and GTM.
ARG VITE_TENANT=
ARG VITE_GTM_ID=
ENV VITE_TENANT=$VITE_TENANT
ENV VITE_GTM_ID=$VITE_GTM_ID

RUN npm run build

FROM node:26-alpine AS run-stage

WORKDIR /app
ENV NODE_ENV=production

COPY package*.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY --from=build-stage /app/dist ./dist

# Draco and Equinox credentials are read from the environment at runtime (see .env-example).
EXPOSE 8000
CMD ["node", "server/index.js"]
