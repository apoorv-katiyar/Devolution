import { Fragment } from 'react';
import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { CustomHomepageGrid } from '@backstage/plugin-home';
import {
  HomePageLayoutBlueprint,
  HomePageWidgetBlueprint,
} from '@backstage/plugin-home-react/alpha';
import { Content, MarkdownContent } from '@backstage/core-components';

const content = `
- **Explore** what your teams own in the [software catalog](/catalog)
- **Create** a new project from a [template](/create)
- **Read** the [documentation](/docs) of a service
`;

const gettingStartedWidget = HomePageWidgetBlueprint.make({
  name: 'getting-started',
  params: {
    name: 'GettingStarted',
    title: 'Getting Started',
    description: 'What you can do in the portal',
    components: async () => ({
      Content: () => <MarkdownContent content={content} />,
    }),
  },
});

// The built-in layout has 10 and then 6 columns on smaller windows, so widgets
// placed side by side in app-config.yaml end up staggered. This one keeps all 12
// columns, then switches to a single stack.
const columns = { xl: 12, lg: 12, md: 12, sm: 4, xs: 4, xxs: 2 };

const homeLayout = HomePageLayoutBlueprint.make({
  params: {
    loader:
      async () =>
      ({ widgets, defaultConfig }) =>
        (
          <Content>
            <CustomHomepageGrid
              cols={columns}
              config={defaultConfig?.map(({ column, row, ...item }) => ({
                ...item,
                x: column,
                y: row,
              }))}
            >
              {widgets.map((widget, index) => (
                <Fragment key={widget.name ?? index}>
                  {widget.component}
                </Fragment>
              ))}
            </CustomHomepageGrid>
          </Content>
        ),
  },
});

export const homeModule = createFrontendModule({
  pluginId: 'home',
  extensions: [gettingStartedWidget, homeLayout],
});
