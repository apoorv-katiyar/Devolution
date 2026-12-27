# Installs the packages. npm stays behind in this stage.
FROM node:26.15.1-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS packages
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# What runs: Node.js, the packages and the code, without even a shell.
FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:1999add58ac3e8267655ac284abb7a518edd4bc39c2d41fa77beb50844421661
ENV NODE_ENV=production
WORKDIR /app
COPY --from=packages /app ./
COPY src ./src
USER 65532
EXPOSE 8080
CMD ["src/index.js"]
