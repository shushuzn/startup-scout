FROM node:22-alpine

WORKDIR /app
COPY mcp/package*.json ./mcp/
RUN cd mcp && npm ci --omit=dev

COPY mcp ./mcp
COPY site ./site
COPY docs ./docs

WORKDIR /app/mcp
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

CMD ["node", "http-server.js"]
