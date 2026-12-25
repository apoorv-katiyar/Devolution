import { createApp } from '@backstage/frontend-defaults';
import { authModule } from './modules/auth';
import { homeModule } from './modules/home';
import { navModule } from './modules/nav';

// The plugins are found automatically, see "packages" in app-config.yaml.
export default createApp({
  features: [authModule, homeModule, navModule],
});
