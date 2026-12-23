# Development image only. The source is mounted from the host at run time.
# For a production image, see packages/backend/Dockerfile.
FROM node:26.15.1-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214

# Only what is needed to compile the native add-ons. Debian removes old
# package versions, so the pinned base image fixes the release instead.
# hadolint ignore=DL3008
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 g++ make \
  && rm -rf /var/lib/apt/lists/*

RUN npm install -g corepack@0.37.0 && corepack enable && npm cache clean --force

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
