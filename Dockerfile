FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --legacy-peer-deps && npm cache clean --force

COPY . .

RUN npm run build && \
    mkdir -p dist/migrations && \
    npx tsc src/migrations/*.ts --outDir dist/migrations --module commonjs --target ES2020 --esModuleInterop --skipLibCheck --resolveJsonModule --moduleResolution node && \
    npm prune --production --legacy-peer-deps && npm cache clean --force

EXPOSE 3000

ENV NODE_ENV=production

CMD ["sh", "-c", "npm run init:db:prod && npm run start:prod"]

