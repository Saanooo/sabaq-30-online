FROM node:24-alpine
WORKDIR /app
COPY package.json server.js questions.js ./
COPY public ./public
ENV PORT=8790
EXPOSE 8790
CMD ["node","server.js"]
