import { ScorecardsApi } from './index';

describe('ScorecardsApi', () => {
  const fetch = jest.fn();
  const discoveryApi = {
    getBaseUrl: jest.fn().mockResolvedValue('http://backstage.test/api/proxy'),
  };
  let api: ScorecardsApi;

  beforeEach(() => {
    jest.clearAllMocks();
    api = new ScorecardsApi({ discoveryApi: discoveryApi as any, fetchApi: { fetch } as any });
  });

  it('loads the first 100 scorecards through Backstage proxy discovery', async () => {
    const payload = { data: [{ id: 7, name: 'Production readiness' }] };
    fetch.mockResolvedValue({ ok: true, json: async () => payload });

    await expect(api.getScorecards()).resolves.toEqual(payload);
    expect(discoveryApi.getBaseUrl).toHaveBeenCalledWith('proxy');
    expect(fetch).toHaveBeenCalledWith(
      'http://backstage.test/api/proxy/scorecards/v1/scorecards?limit=100',
    );
  });

  it('encodes the scorecard identifier and returns detail payloads', async () => {
    const payload = { data: { id: 7, name: 'Security' } };
    fetch.mockResolvedValue({ ok: true, json: async () => payload });

    await expect(api.getEvaluations('team/7')).resolves.toEqual(payload);
    expect(fetch).toHaveBeenCalledWith(
      'http://backstage.test/api/proxy/scorecards/v1/scorecards/team%2F7',
    );
  });

  it('fetches evaluation history filtered to one catalog entity', async () => {
    const payload = { data: [{ catalogId: 12, scorePercentage: 75 }] };
    fetch.mockResolvedValue({ ok: true, json: async () => payload });

    await expect(api.getHistory(7, 12, 25)).resolves.toEqual(payload);
    expect(fetch).toHaveBeenCalledWith(
      'http://backstage.test/api/proxy/scorecards/v1/scorecards/7/history?catalogId=12&limit=25',
    );
  });

  it('fetches scorecards for an encoded catalog entity reference', async () => {
    const payload = { data: { entity: { id: 1 }, scorecards: [] } };
    fetch.mockResolvedValue({ ok: true, json: async () => payload });

    await expect(api.getEntityScorecards('Component', 'team-a', 'service/one')).resolves.toEqual(payload);
    expect(fetch).toHaveBeenCalledWith(
      'http://backstage.test/api/proxy/scorecards/v1/entities/Component/team-a/service%2Fone/scorecards',
    );
  });

  it('fetches remediation items for an encoded group reference', async () => {
    const payload = { data: { group: {}, actionItems: [] } };
    fetch.mockResolvedValue({ ok: true, json: async () => payload });

    await expect(api.getGroupActionItems('default', 'ci/team')).resolves.toEqual(payload);
    expect(fetch).toHaveBeenCalledWith(
      'http://backstage.test/api/proxy/scorecards/v1/groups/default/ci%2Fteam/action-items',
    );
  });

  it('surfaces HTTP failures with status context', async () => {
    fetch.mockResolvedValue({ ok: false, status: 503, statusText: 'Unavailable' });

    await expect(api.getScorecards()).rejects.toThrow(
      'Failed to fetch scorecard data (503 Unavailable)',
    );
  });
});
