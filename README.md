# Scorecards Plugin for Backstage

Browse scorecards from the companion PHP service, inspect rules and levels, review current evaluations, and inspect evaluation history. Catalog entity pages can show scorecards for that entity, and Group pages can show action items derived from failing scorecard rules for owned entities.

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

The service must expose the following read endpoints. Configure the proxy target so `/scorecards/v1/...` is forwarded to these service paths:

- `GET /v1/scorecards?limit=100` — list scorecards.
- `GET /v1/scorecards/{id}` — scorecard definition and latest evaluations.
- `GET /v1/scorecards/{id}/history?catalogId={id}&limit={n}` — evaluation history, optionally filtered to an entity.
- `GET /v1/entities/{kind}/{namespace}/{name}/scorecards` — current scorecards and rule outcomes for a catalog entity.
- `GET /v1/groups/{namespace}/{name}/action-items` — failing scorecard rules for entities owned by a group.

## Catalog entity and group views

Export `EntityScorecardsContent` and add it to an entity page layout in the Backstage app:

```tsx
import { EntityScorecardsContent } from '@vsouz4/scorecards-backstage-plugin';

<EntityLayout.Route path="/scorecards" title="Scorecards">
  <EntityScorecardsContent />
</EntityLayout.Route>
```

For Group entities, add `GroupActionItemsWidget` to the Group page layout:

```tsx
import { GroupActionItemsWidget } from '@vsouz4/scorecards-backstage-plugin';

<EntityLayout.Route path="/scorecards" title="Scorecards">
  <GroupActionItemsWidget />
</EntityLayout.Route>
```

The Group view is derived from the latest failed rules for catalog entities whose owner references that Group. It does not yet support assigned initiatives, due dates, or editable remediation plans. The plugin also does not yet implement every Cortex feature; settings and manual synchronization are not included.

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

GitHub Actions runs the test suite with coverage and builds the package on pushes and pull requests to `main`.

The legacy peer flag is needed for npm's resolver because Backstage's current theme requires React 18 while its Material UI v4 dependency still declares an older React peer range. The plugin itself declares React 18 and React Router as peers.
