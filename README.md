# [Backstage](https://backstage.io)

This is your newly scaffolded Backstage App, Good Luck!

To start the app, run:

```sh
yarn install
yarn start
```

## Running on this computer

Needs Node.js 26.15.1 and Corepack (`npm install -g corepack`, then
`corepack enable`). See [CONTRIBUTING.md](CONTRIBUTING.md) for how to work on
the code and [docs/ROADMAP.md](docs/ROADMAP.md) for what comes next.

Use **one** of these at a time, since both use ports 3000 and 7007. Open
http://localhost:3000 and choose **Enter** to sign in as a guest.

### Directly on Windows (reloads as you edit)

```sh
yarn install   # first time, and after dependencies change
yarn start     # Ctrl+C to stop
```

### In Docker

```sh
docker compose up --build    # first start takes a few minutes
docker compose restart       # after editing: files do not reload on their own
                             # (reinstalls only if dependency files changed)
docker compose down          # stop
```

Both modes use a temporary database, so anything registered in the portal is
lost on restart. Backstage's documented platforms are Linux, macOS and WSL;
running directly on Windows worked when set up but is not one of them.
