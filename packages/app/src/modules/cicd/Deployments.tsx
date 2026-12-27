import { useState } from 'react';
import {
  StatusError,
  StatusOK,
  StatusPending,
  StatusWarning,
} from '@backstage/core-components';
import {
  discoveryApiRef,
  fetchApiRef,
  useApi,
} from '@backstage/frontend-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import {
  Alert,
  Card,
  CardBody,
  CardHeader,
  CellText,
  ColumnConfig,
  Table,
  Text,
  useTable,
} from '@backstage/ui';

// The parts of an Argo CD application that are shown here.
type Application = {
  metadata: { instance: { name: string } };
  status: {
    health?: { status: string };
    // One revision per source, in the order of cluster/bootstrap/services.yaml.
    history?: { id: number; deployedAt: string; revisions: string[] }[];
    conditions?: { message: string }[];
    operationState?: { phase: string; message: string };
  };
};

type Deployment = {
  id: number;
  commit: string;
  url: string;
  deployedAt: string;
  status: string;
};

const statusIcons: Record<string, JSX.Element> = {
  Healthy: <StatusOK />,
  Progressing: <StatusPending />,
  Degraded: <StatusError />,
};

const columns: ColumnConfig<Deployment>[] = [
  {
    id: 'version',
    label: 'Version',
    isRowHeader: true,
    cell: ({ commit, url }) => (
      <CellText title={commit.slice(0, 7)} href={url} />
    ),
  },
  {
    id: 'status',
    label: 'Status',
    cell: ({ status }) => (
      <CellText
        title={status}
        leadingIcon={
          status === 'Replaced'
            ? undefined
            : statusIcons[status] ?? <StatusWarning />
        }
      />
    ),
  },
  {
    id: 'deployed',
    label: 'Deployed',
    cell: ({ deployedAt }) => (
      <CellText title={new Date(deployedAt).toLocaleString()} />
    ),
  },
];

const problemOf = ({ conditions, operationState }: Application['status']) => {
  const messages = conditions?.map(({ message }) => message) ?? [];
  if (['Failed', 'Error'].includes(operationState?.phase ?? '')) {
    messages.push(operationState!.message);
  }
  return messages.join('\n');
};

export const Deployments = () => {
  const { entity } = useEntity();
  const { fetch } = useApi(fetchApiRef);
  const discoveryApi = useApi(discoveryApiRef);
  const [problem, setProblem] = useState('');

  const { tableProps } = useTable<Deployment>({
    mode: 'complete',
    getData: async () => {
      const { 'argocd/app-name': name, 'github.com/project-slug': slug } =
        entity.metadata.annotations!;
      const baseUrl = await discoveryApi.getBaseUrl(
        'backstage-community-argocd',
      );
      const get = async (path: string) => {
        const response = await fetch(`${baseUrl}/${path}`);
        if (!response.ok) {
          throw new Error(
            `Argo CD does not answer (${response.status}). Is the cluster running? See docs/ci-cd.md.`,
          );
        }
        return response.json();
      };

      const [instance] = await get(`find/name/${name}?expand=applications`);
      if (!instance) {
        return [];
      }
      const { metadata, status }: Application = instance.applications[0];
      setProblem(problemOf(status));

      const history = (status.history ?? []).reverse();
      return Promise.all(
        history.map(async ({ id, deployedAt, revisions }, index) => {
          // The pipeline names the deployed commit in the message, see service.yml.
          const { message } = await get(
            `argoInstance/${metadata.instance.name}/applications/name/${name}/revisions/${revisions[1]}/metadata?sourceIndex=1`,
          );
          const commit = message.replace('Deploy ', '').trim();
          return {
            id,
            commit,
            url: `https://github.com/${slug}/commit/${commit}`,
            deployedAt,
            status:
              index === 0 ? status.health?.status ?? 'Unknown' : 'Replaced',
          };
        }),
      );
    },
  });

  return (
    <Card>
      <CardHeader>
        <Text variant="title-medium">Deployments</Text>
      </CardHeader>
      <CardBody>
        {problem && <Alert status="danger" icon title={problem} mb="4" />}
        <Table
          columnConfig={columns}
          emptyState={
            <Text>
              Not deployed yet. This needs a finished pipeline and a merged
              deployment request.
            </Text>
          }
          {...tableProps}
        />
      </CardBody>
    </Card>
  );
};
