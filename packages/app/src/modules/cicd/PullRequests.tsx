import {
  StatusError,
  StatusOK,
  StatusPending,
} from '@backstage/core-components';
import { useApi } from '@backstage/frontend-plugin-api';
import { scmAuthApiRef } from '@backstage/integration-react';
import { useEntity } from '@backstage/plugin-catalog-react';
import {
  Card,
  CardBody,
  CardHeader,
  CellText,
  ColumnConfig,
  Table,
  Text,
  useTable,
} from '@backstage/ui';

const query = `
  query ($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      pullRequests(states: OPEN, last: 100) {
        nodes {
          id
          number
          title
          url
          isDraft
          createdAt
          author { login }
          commits(last: 1) {
            nodes { commit { statusCheckRollup { state } } }
          }
        }
      }
    }
  }
`;

type PullRequest = {
  id: string;
  number: number;
  title: string;
  url: string;
  isDraft: boolean;
  createdAt: string;
  // Missing when the account no longer exists.
  author?: { login: string };
  commits: { nodes: { commit: { statusCheckRollup?: { state: string } } }[] };
};

const pipelineStatus = (state?: string) => {
  switch (state) {
    case undefined:
      return { title: 'Not started' };
    case 'SUCCESS':
      return { title: 'Passed', leadingIcon: <StatusOK /> };
    case 'FAILURE':
    case 'ERROR':
      return { title: 'Failed', leadingIcon: <StatusError /> };
    default:
      return { title: 'Running', leadingIcon: <StatusPending /> };
  }
};

const columns: ColumnConfig<PullRequest>[] = [
  {
    id: 'title',
    label: 'Pull request',
    isRowHeader: true,
    cell: ({ author, isDraft, number, title, url }) => (
      <CellText
        title={title}
        description={`#${number} by ${author?.login ?? 'ghost'}${
          isDraft ? ', draft' : ''
        }`}
        href={url}
      />
    ),
  },
  {
    id: 'pipeline',
    label: 'Pipeline',
    cell: ({ commits }) => (
      <CellText
        {...pipelineStatus(commits.nodes[0]?.commit.statusCheckRollup?.state)}
      />
    ),
  },
  {
    id: 'opened',
    label: 'Opened',
    cell: ({ createdAt }) => (
      <CellText title={new Date(createdAt).toLocaleDateString()} />
    ),
  },
];

export const PullRequests = () => {
  const { entity } = useEntity();
  const scmAuthApi = useApi(scmAuthApiRef);

  const { tableProps } = useTable<PullRequest>({
    mode: 'complete',
    getData: async () => {
      const [owner, name] =
        entity.metadata.annotations!['github.com/project-slug'].split('/');
      const { headers } = await scmAuthApi.getCredentials({
        url: 'https://github.com/',
      });
      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers,
        body: JSON.stringify({ query, variables: { owner, name } }),
      });
      const { data, errors, message } = await response.json();
      if (!data?.repository) {
        throw new Error(`GitHub: ${errors?.[0].message ?? message}`);
      }
      return data.repository.pullRequests.nodes.reverse();
    },
  });

  return (
    <Card>
      <CardHeader>
        <Text variant="title-medium">Open pull requests</Text>
      </CardHeader>
      <CardBody>
        <Table
          columnConfig={columns}
          emptyState={<Text>No open pull requests</Text>}
          {...tableProps}
        />
      </CardBody>
    </Card>
  );
};
