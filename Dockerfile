# Use Node.js base image
FROM node:20-alpine

# Set work directory
WORKDIR /app

# Copy package files first for better caching
COPY package.json ./

# Install dependencies (this will rebuild native modules for the container architecture)
RUN yarn install

# Copy source code
COPY . .

# Build the application
RUN yarn build

# Expose port
EXPOSE 4900

# Start the app
CMD ["node", "build/main.js"]