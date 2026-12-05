/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { useApi, useRouteRefParams } from '@backstage/core-plugin-api';
import { ScorecardsApi } from '../../api';
import { LevelsTable, RulesList, ScoresTable, ScorecardDetailsPage } from './ScorecardDetailsPage';

jest.mock('@backstage/core-plugin-api', () => ({
  ...jest.requireActual('@backstage/core-plugin-api'),
  useApi: jest.fn(),
  useRouteRefParams: jest.fn(),
}));

describe('scorecard detail tables', () => {
  const mockUseApi = useApi as jest.MockedFunction<typeof useApi>;
  const mockUseRouteRefParams = useRouteRefParams as jest.MockedFunction<typeof useRouteRefParams>;

  it('loads and displays the selected scorecard details', async () => {
    const getEvaluations = jest.fn().mockResolvedValue({ data: {
      id: 9,
      name: 'Production readiness',
      filterRule: 'kind=component',
      rules: [{ name: 'Has owner', rule: 'metadata.owner exists', points: 1 }],
      levels: [],
      evaluations: [],
    } });
    mockUseApi.mockReturnValue({ getEvaluations } as unknown as ScorecardsApi);
    mockUseRouteRefParams.mockReturnValue({ id: '9' } as never);

    render(<ScorecardDetailsPage />);
    expect(await screen.findByText('Production readiness')).toBeTruthy();
    expect(screen.getByText('Filter rule: kind=component')).toBeTruthy();
    expect(getEvaluations).toHaveBeenCalledWith('9');
  });

  it('shows scores and expands evaluation rules with pass/fail state', async () => {
    const getHistory = jest.fn().mockResolvedValue({ data: [{
      catalogId: 7,
      scorecardId: 5,
      score: 8,
      maxScore: 10,
      scorePercentage: 80,
      passingRuleIds: [1],
      failingRuleIds: [2],
      levelId: 1,
      evaluatedAt: '2026-01-01T12:00:00+00:00',
    }] });
    mockUseApi.mockReturnValue({ getHistory } as unknown as ScorecardsApi);
    render(<ScoresTable scorecardId={5} evaluations={[{
      scorePercentage: 80,
      catalog: { id: 7, title: 'payments-api' },
      level: { name: 'Gold', color: 'e6b422' },
      rules: [
        { name: 'Has owner', rule: 'metadata.owner exists', points: 8, passing: true },
        { name: 'Has docs', rule: 'metadata.annotations.docs exists', points: 2, passing: false },
      ],
    }]} />);

    expect(screen.getByText('payments-api')).toBeTruthy();
    expect(screen.getByText('80%')).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Search catalog entities' }), {
      target: { value: 'missing' },
    });
    expect(screen.getByText('No catalog entities match “missing”.')).toBeTruthy();
    fireEvent.change(screen.getByRole('textbox', { name: 'Search catalog entities' }), {
      target: { value: 'payments' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Expand rules and history for payments-api' }));
    expect(screen.getByText('Has owner')).toBeTruthy();
    expect(screen.getByText('Has docs')).toBeTruthy();
    expect(await screen.findByText(new Date('2026-01-01T12:00:00+00:00').toLocaleString())).toBeTruthy();
    expect(getHistory).toHaveBeenCalledWith(5, 7);
  });

  it('shows level rules and plain rules', () => {
    const rule = { name: 'Has owner', rule: 'metadata.owner exists', points: 5 };
    const { rerender } = render(<LevelsTable levels={[{
      name: 'Gold', color: 'e6b422', rules: [rule],
    }]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Expand rules for Gold' }));
    expect(screen.getByText('Has owner')).toBeTruthy();

    rerender(<RulesList rules={[rule]} />);
    expect(screen.getByText('Rules')).toBeTruthy();
    expect(screen.getByText('Has owner')).toBeTruthy();
  });
});
