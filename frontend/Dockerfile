# Build stage
FROM node:20-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

ARG REACT_APP_API_URL
ENV REACT_APP_API_URL=$REACT_APP_API_URL

COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine AS production

RUN npm install -g serve

WORKDIR /app
COPY --from=build /app/build ./build

# Serve on port 80
EXPOSE 80
CMD ["serve", "-s", "build", "-l", "80"]
