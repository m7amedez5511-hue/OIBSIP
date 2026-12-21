# Base Image
FROM node:25-alpine AS base
# -----------------------
# Development Stage
# -----------------------
FROM base AS development

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy project files
COPY . .

EXPOSE 3000

CMD ["node", "src/server.js"]

# -----------------------
# Production Stage
# -----------------------
FROM base AS production

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install only production deps
RUN npm install --omit=dev

# Copy project files
COPY . . 

EXPOSE 3000

CMD ["node", "src/server.js"]