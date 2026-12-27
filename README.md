# Devolution

A developer portal built on [Backstage](https://backstage.io).

## Run it

Set up [GitHub sign-in](#sign-in-with-github) first. Then use **one** of these at a
time, since both use ports 3000 and 7007, and open http://localhost:3000.

### In Docker

```sh
docker compose up --build            # the first start takes a few minutes
docker compose restart backstage     # after editing: files do not reload on their own
docker compose down                  # stop
```

Data is kept in PostgreSQL, in the `database` volume. To start over, run
`docker compose down` and then `docker volume rm devolution_database`.

### Directly on Windows

Needs Node.js 26.15.1 and Corepack (`npm install -g corepack`, then
`corepack enable`).

```sh
yarn install   # first time, and after dependencies change
yarn start     # reloads as you edit; Ctrl+C to stop
```

The database is temporary here. A restart loses everything registered in the portal,
and open browser tabs have to be reloaded. Backstage's documented platforms are Linux,
macOS and WSL; running directly on Windows worked when set up but is not one of them.

## Create and deploy services

**Create** in the portal makes a GitHub repository with a pipeline that tests, scans, signs
and deploys the service. Services run on an optional local cluster, and show their
pipelines, pull requests and deployments under **CI/CD**. See
[docs/ci-cd.md](docs/ci-cd.md).

## Sign in with GitHub

1. Create an OAuth App at <https://github.com/settings/developers> (**OAuth Apps**,
   then **New OAuth App**):
   - Homepage URL: `http://localhost:3000`
   - Authorization callback URL:
     `http://localhost:7007/api/auth/github/handler/frame`
2. Select **Generate a new client secret**.
3. Copy `app-config.local.example.yaml` to `app-config.local.yaml` and paste in
   the Client ID and secret. Git ignores this file; never commit or share the
   secret.
4. Restart Backstage.

Only the people listed in [catalog/org.yaml](catalog/org.yaml) can sign in. To add
someone, add a `User` whose name is their GitHub username.

## Where things are

| Path                                                     | Contents                                                          |
| -------------------------------------------------------- | ----------------------------------------------------------------- |
| `packages/app`                                           | Frontend: sign-in page, home page and sidebar                     |
| `packages/backend`                                       | Backend: the list of installed plugins, and the production image  |
| `plugins`                                                | Our own plugins, created with `yarn new`                          |
| `catalog`                                                | Teams and people                                                  |
| `templates`                                              | Software templates, shown under **Create**                        |
| `cluster`                                                | The local cluster: how and which services run on it               |
| `.github/workflows`                                      | Pipelines of the portal and of every service                      |
| `app-config.yaml`                                        | Settings; `app-config.production.yaml` changes them in production |
| `compose.yaml`, `docker`                                 | The Docker development setup                                      |
| [docs/ROADMAP.md](docs/ROADMAP.md), [docs/adr](docs/adr) | What comes next, and why things are the way they are              |

To work on the code, see [CONTRIBUTING.md](CONTRIBUTING.md).
