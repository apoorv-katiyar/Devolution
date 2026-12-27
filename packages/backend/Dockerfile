# Production image: the backend, which also serves the frontend. It packages what was
# built on the host, using the same Node.js version as below (see .nvmrc):
#
#   yarn install --immutable && yarn tsc && yarn build:backend && yarn build-image
FROM node:26.15.1-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214

# npm is not used here, and the scan in the pipeline finds vulnerable packages in it.
RUN rm -r /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx

ENV NODE_ENV=production
USER node
WORKDIR /app

# The dependencies come first, so that this slow part is reused until they change.
COPY --chown=node:node .yarn ./.yarn
COPY --chown=node:node .yarnrc.yml backstage.json package.json yarn.lock packages/backend/dist/skeleton.tar.gz ./
RUN tar xzf skeleton.tar.gz && rm skeleton.tar.gz
RUN --mount=type=cache,target=/home/node/.yarn/berry,uid=1000,gid=1000 \
    node .yarn/releases/yarn-*.cjs workspaces focus --all --production

COPY --chown=node:node catalog ./catalog
COPY --chown=node:node templates ./templates
COPY --chown=node:node app-config.yaml app-config.production.yaml catalog-info.yaml packages/backend/dist/bundle.tar.gz ./
RUN tar xzf bundle.tar.gz && rm bundle.tar.gz

CMD ["node", "packages/backend", "--config", "app-config.yaml", "--config", "app-config.production.yaml"]
