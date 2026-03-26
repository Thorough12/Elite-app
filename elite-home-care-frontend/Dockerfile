# Dockerfile
FROM node:23-alpine

WORKDIR /workspaces/elite-home-care-react

RUN apk add --no-cache git openssh-client

COPY package.json package-lock.json* ./

RUN npm install

COPY . .

EXPOSE 3000

ENV NODE_ENV=development

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "3000"]
