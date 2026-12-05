import {
  createPlugin,
  createRoutableExtension,
  createApiFactory,
  discoveryApiRef,
  fetchApiRef,
} from '@backstage/core-plugin-api';

import { rootRouteRef, scorecardRouteRef } from './routes';
import { scorecardsApiRef, ScorecardsApi } from './api';

export const scorecardsPlugin = createPlugin({
  id: 'scorecards',
  routes: {
    root: rootRouteRef,
    scorecard: scorecardRouteRef,
  },
  apis: [
    createApiFactory({
      api: scorecardsApiRef,
      deps: {
        discoveryApi: discoveryApiRef,
        fetchApi: fetchApiRef,
      },
      factory: ({ discoveryApi, fetchApi }) => {
        return new ScorecardsApi({
          discoveryApi,
          fetchApi,
        });
      },
    }),
  ],
});

export const ScorecardsPage = scorecardsPlugin.provide(
  createRoutableExtension({
    name: 'ScorecardsPage',
    component: () =>
      import('./components/ScorecardsHomepageComponent').then(m => m.ScorecardsHomepageComponent),
    mountPoint: rootRouteRef,
  }),
);
