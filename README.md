# Scorecards Plugin for Backstage

Browse scorecards from the companion PHP service, inspect their rules and levels, and review the latest evaluation for each catalog entity. The list and evaluation views include client-side search.

The package is updated against the Backstage 1.57 release line. It uses Backstage's discovery and fetch APIs to reach the configured proxy, so it works with Backstage's proxy base URL instead of constructing `/api/proxy` from `backend.baseUrl`.

## Setup and Integration

Install the plugin
```shell
$ yarn add --cwd packages/app @vsouz4/scorecards-backstage-plugin
```

Add proxy config
```
# app-config.yaml

proxy:
  '/scorecards':
    target: '<SCORECARDS_API_URL>'
```

The service must expose `GET /v1/scorecards?limit=100` and `GET /v1/scorecards/{id}`. Configure the proxy target so `/scorecards/v1/...` is forwarded to those service paths.

## Current scope

The PHP API currently returns scorecard definitions and the latest evaluations. It does not expose historical score trends, initiatives/action items, group summaries, or per-entity scorecard queries. Those Cortex plugin capabilities need corresponding backend endpoints and data models before this plugin can provide equivalent views. The current plugin provides the global scorecard list and detail views, with search across scorecards and evaluated catalog entities.

Export the plugin
```ts
# packages/app/src/plugins.ts

export { scorecardsPlugin } from '@vsouz4/scorecards-backstage-plugin';
```

Setup route
```tsx
# packages/app/src/App.tsx

import { ScorecardsPage } from '@vsouz4/scorecards-backstage-plugin';

...

<Route path="/scorecards" element={<ScorecardsPage />} />
```

Add a new sidebar item
```tsx
# packages/app/src/components/Root/Root.tsx

import LayersIcon from '@material-ui/icons/Layers';

...

<SidebarItem icon={LayersIcon} to="scorecards" text="Scorecards" />
```

## Development

```shell
npm install --legacy-peer-deps
npm test
npm run build
```

The legacy peer flag is needed for npm's resolver because Backstage's current theme requires React 18 while its Material UI v4 dependency still declares an older React peer range. The plugin itself declares React 18 and React Router as peers.
