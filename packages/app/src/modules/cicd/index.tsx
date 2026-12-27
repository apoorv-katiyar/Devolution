import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { EntityContentBlueprint } from '@backstage/plugin-catalog-react/alpha';

const pullRequests = EntityContentBlueprint.make({
  name: 'pull-requests',
  params: {
    path: 'pull-requests',
    title: 'Pull requests',
    group: 'deployment',
    filter: {
      'metadata.annotations.github.com/project-slug': { $exists: true },
    },
    loader: async () => {
      const { PullRequests } = await import('./PullRequests');
      return <PullRequests />;
    },
  },
});

const deployments = EntityContentBlueprint.make({
  name: 'deployments',
  params: {
    path: 'deployments',
    title: 'Deployments',
    group: 'deployment',
    filter: { 'metadata.annotations.argocd/app-name': { $exists: true } },
    loader: async () => {
      const { Deployments } = await import('./Deployments');
      return <Deployments />;
    },
  },
});

export const cicdModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [pullRequests, deployments],
});
