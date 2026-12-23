# Development image only. The source is mounted from the host at run time.
# For a production image, see packages/backend/Dockerfile.
FROM node:26-bookworm-slim

# Only what is needed to compile the native add-ons.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 g++ make \
  && rm -rf /var/lib/apt/lists/*

RUN npm install -g corepack && corepack enable && npm cache clean --force

# Create the volume mount points up front so new volumes are owned by "node".
# The temporary PostgreSQL database refuses to run as root.
RUN mkdir -p /app/node_modules /app/packages/app/node_modules \
      /app/packages/backend/node_modules \
  && chown -R node:node /app

COPY --chmod=755 dev-start.sh /usr/local/bin/dev-start.sh

# Yarn's download cache goes here and is deleted after installing.
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0 YARN_GLOBAL_FOLDER=/tmp/yarn
USER node
WORKDIR /app

CMD ["dev-start.sh"]
