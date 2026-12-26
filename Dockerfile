# Stage 1: Build TypeScript Application
FROM node:26-alpine AS builder

WORKDIR /app

# Install build tools for native dependencies (e.g. better-sqlite3)
RUN apk add --no-cache python3 make g++

# Copy package files and postinstall patch script for dependency caching
COPY package*.json tsconfig.json ./
COPY scripts ./scripts

# Install all dependencies (including devDependencies for tsc)
RUN npm ci

# Copy source code
COPY src ./src

# Build TypeScript to JavaScript and prune devDependencies for runtime
RUN npm run build && npm prune --omit=dev


# Stage 2: Lightweight Production Runtime
FROM node:26-alpine AS runtime

WORKDIR /app

# Create data directory and non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup && mkdir -p /app/data

# Copy package files, production dependencies, and compiled files from builder
COPY package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# Change ownership to non-root user
RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000
ENV ACTUAL_DATA_DIR=/app/data

ENTRYPOINT ["node", "dist/index.js"]
