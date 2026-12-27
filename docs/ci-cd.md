# CI/CD

How a change to a service gets from a pull request to the cluster.

```mermaid
flowchart LR
  pr[Pull request] -- test, scan, build --> main[Merge to main]
  main -- publish, sign --> image[(Image on GitHub)]
  main -- record the image --> deploy[Branch deploy]
  deploy -- Argo CD --> cluster[Cluster]
  image --> cluster
```

Each service has a **CI/CD** tab in the portal with its pipelines, open pull requests and
deployments.

| Part                                    | Where                                            |
| --------------------------------------- | ------------------------------------------------ |
| Template that creates a service         | `templates/nodejs-service`                       |
| Pipeline of every service               | `.github/workflows/service.yml`                  |
| Building, scanning and signing an image | `.github/workflows/image.yml`                    |
| Which services run on the cluster       | `cluster/services`                               |
| How they run                            | `cluster/chart`                                  |
| The cluster and Argo CD                 | `cluster` in `compose.yaml`, `cluster/bootstrap` |
| The CI/CD tab                           | `packages/app/src/modules/cicd`                  |

## Start the cluster

It is optional and needs about 1.5 GB of memory.

```sh
docker compose --profile cluster up --detach   # ready after about two minutes
docker compose stop cluster                    # frees the memory, keeps everything
docker compose --profile cluster down          # stops the portal as well
```

- <http://argocd.localhost:8080> is Argo CD. It is read-only, because it follows Git.
- `http://<service>.localhost:8080` is a service.

Only this computer can reach them.

To build the cluster again from what is in Git, remove it and start it as above:

```sh
docker compose rm --stop --force cluster
docker volume rm $(docker volume ls --quiet --filter name=devolution_cluster)
```

## Create a service

1. Choose **Create**, then **Node.js service**. The first time, GitHub asks for your
   permission: the repository is created with your own access.
2. Wait until the first pipeline of the new service has finished.
3. Merge the pull request that the portal opened in this repository. It adds the service
   to `cluster/services`, and the service is running a minute or two later.

## Change a service

Open a pull request in its repository. It can be merged when the pipeline has passed, and
is deployed within two minutes after the pipeline of the merge. If the new version does not
start, the old one keeps running and the deployment is shown as `Degraded`.

Settings such as the number of copies and environment variables are in the service's
`deploy/values.yaml`. [cluster/chart/values.yaml](../cluster/chart/values.yaml) lists all
of them. The cluster expects that a service listens on port 8080, answers `/healthz`, and
needs neither root rights nor a writable file system.

## Go back to an earlier version

Revert the pull request in the service's repository.

If that takes too long, open the earlier pipeline on GitHub and run only its `deploy` job
again. This deploys the image from that time without building anything, and works for 30
days. Still revert the pull request afterwards, or the next merge brings the change back.

## Remove a service

Delete its file from `cluster/services`. Argo CD then removes the service from the cluster.
The repository and the catalog entry stay until you delete those too.

## Security scans

[Trivy](https://trivy.dev) scans every change, and everything again each Monday, because
vulnerabilities become known in versions that did not change. It reports what is of high or
critical severity.

| What it scans                                             | What happens when it finds something                                                                 |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Every image, and the packages of a service                | The pipeline fails and nothing is published                                                          |
| Secrets and unsafe settings in the source                 | The same                                                                                             |
| The packages of the portal, including those that build it | GitHub lists it under **Security**, **Code scanning**. Only a pull request that adds a finding fails |

GitHub sends an e-mail when a Monday run fails. For a service, the update is usually waiting
as a pull request from Dependabot. After 60 days without any activity in a repository, GitHub
turns its Monday run off.

## When something is wrong

| What you see                                  | What it means                                                                                              |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `Argo CD does not answer`                     | The cluster is not running, or the portal runs directly on Windows, from where it cannot reach the cluster |
| `failed to generate manifest`, `not deployed` | The first pipeline has not finished yet                                                                    |
| `Degraded`                                    | The version does not start. **Open in Argo CD**, on the overview of the service, leads to its log          |
| `ImagePullBackOff` in Argo CD                 | GitHub keeps the image private. Make the package public in its settings on GitHub                          |

## Check where an image comes from

The signature names the commit and the pipeline that built the image:

```sh
gh attestation verify oci://ghcr.io/apoorv-katiyar/<service>:<commit> --owner apoorv-katiyar
```

## Limits

- Repositories and images have to be public, because the cluster reads them without a
  password. It accepts only those of `apoorv-katiyar`.
- The cluster is for development. It has one machine, keeps no files for services, and has
  no place for their passwords yet (Phase 5 of the [roadmap](ROADMAP.md)).
- The cluster does not check signatures yet.
- The portal has the same checks and a signed image, but does not run on the cluster yet.
  It would need its own database and GitHub sign-in there.
