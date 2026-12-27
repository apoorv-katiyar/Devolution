# Services on the cluster

Argo CD deploys one service for each `.yaml` file here. The portal proposes the file in a
pull request when it creates a service; merging that pull request approves the deployment.
Deleting the file removes the service from the cluster.
