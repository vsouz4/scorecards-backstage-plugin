import {
  createApiRef,
  DiscoveryApi,
  FetchApi,
} from '@backstage/core-plugin-api';

export type ScorecardSummary = {
  id: number;
  name: string;
};

export type ScorecardListResponse = {
  data: ScorecardSummary[];
};

export type ScorecardDetailsResponse = {
  data: {
    id: number;
    name: string;
    filterRule?: string;
    rules: Array<{ name: string; rule: string; points: number }>;
    levels: Array<{
      name: string;
      color: string;
      rules: Array<{ name: string; points: number }>;
    }>;
    evaluations: Array<{
      scorePercentage: number;
      catalog: {
        id: number;
        title: string | null;
        name?: string | null;
        kind?: string | null;
        namespace?: string;
      };
      level?: { name: string; color: string } | null;
      rules: Array<{
        name: string;
        rule: string;
        points: number;
        passing: boolean;
      }>;
    }>;
  };
};

export type ScorecardEvaluationHistoryEntry = {
  catalogId: number;
  scorecardId: number;
  score: number;
  maxScore: number;
  scorePercentage: number;
  passingRuleIds: number[];
  failingRuleIds: number[];
  levelId: number | null;
  evaluatedAt: string;
};

export type EntityScorecardsResponse = {
  data: {
    entity: { id: number; kind: string; namespace: string; name: string };
    scorecards: Array<{
      id: number;
      name: string;
      score: number;
      maxScore: number;
      scorePercentage: number;
      level: { name: string; color: string } | null;
      rules: Array<{ id: number; name: string; points: number; passing: boolean }>;
    }>;
  };
};

export type GroupActionItemsResponse = {
  data: {
    group: { kind: string; namespace: string; name: string };
    actionItems: Array<{
      entity: { id: number; kind: string; namespace: string; name: string; title: string | null };
      scorecard: { id: number; name: string };
      scorePercentage: number;
      rule: { id: number; name: string; description: string; points: number };
    }>;
  };
};

export const scorecardsApiRef = createApiRef<ScorecardsApi>({
  id: 'plugin.scorecards.service',
});

export type ScorecardsApiOptions = {
  discoveryApi: DiscoveryApi;
  fetchApi: FetchApi;
};

export class ScorecardsApi {
  private readonly discoveryApi: DiscoveryApi;
  private readonly fetchApi: FetchApi;

  constructor(options: ScorecardsApiOptions) {
    this.discoveryApi = options.discoveryApi;
    this.fetchApi = options.fetchApi;
  }

  private async get<T>(path: string): Promise<T> {
    const proxyUrl = await this.discoveryApi.getBaseUrl('proxy');
    const response = await this.fetchApi.fetch(
      `${proxyUrl}/scorecards/v1${path}`,
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch scorecard data (${response.status} ${response.statusText})`,
      );
    }

    return (await response.json()) as T;
  }

  getScorecards(): Promise<ScorecardListResponse> {
    return this.get<ScorecardListResponse>('/scorecards?limit=100');
  }

  getEvaluations(scorecardId: number | string): Promise<ScorecardDetailsResponse> {
    return this.get<ScorecardDetailsResponse>(
      `/scorecards/${encodeURIComponent(String(scorecardId))}`,
    );
  }

  getHistory(
    scorecardId: number | string,
    catalogId: number,
    limit = 100,
  ): Promise<{ data: ScorecardEvaluationHistoryEntry[] }> {
    const query = new URLSearchParams({ catalogId: String(catalogId), limit: String(limit) });
    return this.get<{ data: ScorecardEvaluationHistoryEntry[] }>(
      `/scorecards/${encodeURIComponent(String(scorecardId))}/history?${query}`,
    );
  }

  getEntityScorecards(kind: string, namespace: string, name: string): Promise<EntityScorecardsResponse> {
    return this.get<EntityScorecardsResponse>(
      `/entities/${encodeURIComponent(kind)}/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}/scorecards`,
    );
  }

  getGroupActionItems(namespace: string, name: string): Promise<GroupActionItemsResponse> {
    return this.get<GroupActionItemsResponse>(
      `/groups/${encodeURIComponent(namespace)}/${encodeURIComponent(name)}/action-items`,
    );
  }
}
