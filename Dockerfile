# Stage 1: Build TypeScript Application
FROM node:26-alpine AS builder

WORKDIR /app

# Copy package files for dependency caching
COPY package*.json tsconfig.json ./

# Install all dependencies (including devDependencies for tsc)
RUN npm ci

# Copy source code
COPY src ./src

# Build TypeScript to JavaScript
RUN npm run build


# Stage 2: Lightweight Production Runtime
FROM node:26-alpine AS runtime

WORKDIR /app

# Create data directory and non-root user for security
RUN addgroup -S appgroup && adduser -S appuser -G appgroup && mkdir -p /app/data

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy compiled files from builder
COPY --from=builder /app/dist ./dist

# Change ownership to non-root user
RUN chown -R appuser:appgroup /app

USER appuser

EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000
ENV ACTUAL_DATA_DIR=/app/data

ENTRYPOINT ["node", "dist/index.js"]
