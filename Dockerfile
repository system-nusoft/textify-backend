FROM node:16-alpine@sha256:8569c8f07454ec42501e5e40a680e49d3f9aabab91a6c149e309bac63a3c8d54 as builder

WORKDIR /usr/src/app

COPY package*.json ./
COPY prisma ./prisma/

RUN apk add --update && rm -rf /var/cache/apk/*

# RUN chown -R node:node /usr/src/app
# USER node

RUN npm i

COPY . .

RUN npm run build

# ---

FROM builder as production

ENV NODE_ENV production

WORKDIR /usr/src/app

COPY . .

COPY --from=builder /usr/src/app/node_modules/ /usr/src/app/node_modules/
COPY --from=builder /usr/src/app/dist /usr/src/app/dist

EXPOSE 3000

ENTRYPOINT ["npm", "run"]
CMD ["start:prod-pm2"]
