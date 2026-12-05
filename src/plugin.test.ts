import { scorecardsPlugin, ScorecardsPage } from './plugin';
import { ScorecardsApi } from './api';

describe('scorecards plugin registration', () => {
  it('registers its identity, route references, API factory, and page extension', () => {
    expect(scorecardsPlugin.getId()).toBe('scorecards');
    expect(scorecardsPlugin.routes.root).toBeDefined();
    expect(scorecardsPlugin.routes.scorecard).toBeDefined();
    expect(Array.from(scorecardsPlugin.getApis())).toHaveLength(1);
    expect(ScorecardsPage).toBeDefined();
  });

  it('builds the scorecards API from Backstage discovery and fetch APIs', () => {
    const factory = Array.from(scorecardsPlugin.getApis())[0];
    const api = factory.factory({ discoveryApi: {} as any, fetchApi: {} as any } as any);
    expect(api).toBeInstanceOf(ScorecardsApi);
  });
});
