# Build stage
FROM node:22.12.0-alpine AS build

WORKDIR /usr/src/app

# Install dependencies for build
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile

# Copy source code (needed for build)
COPY . .

# Build the application
RUN yarn build

# Production stage
FROM node:22.12.0-alpine

WORKDIR /usr/src/app

# Install only production dependencies
COPY package.json yarn.lock ./
RUN yarn install --production --frozen-lockfile && \
    yarn cache clean

# Copy ONLY the built application (dist directory)
COPY --from=build --chown=node:node /usr/src/app/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Change ownership of the app directory
RUN chown -R nodejs:nodejs /usr/src/app

# Switch to non-root user
USER nodejs

# Expose the correct port
EXPOSE 50052

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:50052/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })" || exit 1

# Start the application
CMD ["node", "-r", "module-alias/register", "dist/index.js"]
