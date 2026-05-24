FROM node:20-alpine

WORKDIR /app

RUN npm install -g bun

COPY . .

RUN bun install

EXPOSE 3000

CMD ["bun", "run", "dev"]