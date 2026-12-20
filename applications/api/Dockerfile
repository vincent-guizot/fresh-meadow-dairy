FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Ensure sequelize-cli in container connects to postgres container
RUN node -e 'const c = require("./config/config.json"); for (let k in c) { c[k].host = "db"; c[k].port = 5432; } require("fs").writeFileSync("./config/config.json", JSON.stringify(c, null, 2));'

EXPOSE 3120

CMD ["sh", "-c", "node bin/init-db.js && node bin/www"]
