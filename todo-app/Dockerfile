# Build stage for frontend
FROM node:18-alpine AS frontend-builder

WORKDIR /app/frontend

# Copy package files
COPY frontend/package*.json ./

# Install dependencies
RUN npm ci

# Copy source files
COPY frontend/ ./

# Build frontend
RUN npm run build

# Production stage
FROM node:18-alpine AS backend-builder

WORKDIR /app/backend

# Copy package files
COPY backend/package*.json ./

# Install dependencies
RUN npm ci

# Copy source files
COPY backend/ ./

# Build backend
RUN npm run build

# Final stage
FROM node:18-alpine AS production

# Install production dependencies for backend
WORKDIR /app/backend

COPY backend/package*.json ./
RUN npm ci --only=production

# Copy built backend
COPY --from=backend-builder /app/backend/dist ./dist
COPY --from=backend-builder /app/backend/.env .

# Copy built frontend
COPY --from=frontend-builder /app/frontend/dist ../frontend-dist

# Create db directory
RUN mkdir -p db

# Expose port
EXPOSE 3001

# Start the server
CMD ["node", "dist/index.js"]
