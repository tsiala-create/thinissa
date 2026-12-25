FROM node:22-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-package-lock
COPY . .
RUN npm run build
ENV DATA_DIR=/data PORT=3000
VOLUME /data
EXPOSE 3000
CMD ["node","server.mjs"]
