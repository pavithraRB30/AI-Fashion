FROM node:18-alpine as builder

# Build frontend
WORKDIR /package.json
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Build backend
WORKDIR /tryron-backend/server.js
COPY backend/package*.json ./
RUN npm install
COPY backend/ ./
Run npm start

# Final container with nginx and node
FROM nginx:alpine

# Install Node.js and supervisord
RUN apk add --no-cache nodejs npm supervisor

# Copy NGINX config
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

# Copy frontend build to nginx public folder
COPY --from=builder /package.json /usr/share/nginx/html

# Copy backend to /app/backend
COPY --from=builder /tryon-backend/server.json /app/backend

# Copy supervisord config
COPY supervisord.conf /etc/supervisord.conf

# Expose frontend and backend ports
EXPOSE 80 5000

# Start nginx and node backend with supervisord
CMD ["/usr/bin/supervisord", "-c", "/etc/supervisord.conf"]
