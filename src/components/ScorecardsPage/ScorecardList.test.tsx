/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { useApi, useRouteRef } from '@backstage/core-plugin-api';
import { ScorecardsApi } from '../../api';
import { ScorecardsPage } from './ScorecardsPage';

jest.mock('@backstage/core-plugin-api', () => ({
  ...jest.requireActual('@backstage/core-plugin-api'),
  useApi: jest.fn(),
  useRouteRef: jest.fn(),
}));

jest.mock('@backstage/core-components', () => {
  const ReactRuntime = require('react');
  return {
    Button: ({ children, to }: any) => ReactRuntime.createElement('a', { href: to }, children),
    Content: ({ children }: any) => ReactRuntime.createElement('div', null, children),
    EmptyState: ({ title }: any) => ReactRuntime.createElement('div', null, title),
    ItemCardGrid: ({ children }: any) => ReactRuntime.createElement('div', null, children),
    ItemCardHeader: ({ title }: any) => ReactRuntime.createElement('h2', null, title),
    Progress: () => ReactRuntime.createElement('div', null, 'Loading'),
    WarningPanel: ({ children }: any) => ReactRuntime.createElement('div', null, children),
  };
});

describe('ScorecardList', () => {
  const mockUseApi = useApi as jest.MockedFunction<typeof useApi>;
  const mockUseRouteRef = useRouteRef as jest.MockedFunction<typeof useRouteRef>;

  beforeEach(() => {
    mockUseApi.mockReturnValue({
      getScorecards: jest.fn().mockResolvedValue({
        data: [
          { id: 1, name: 'Production readiness' },
          { id: 2, name: 'Security baseline' },
        ],
      }),
    } as unknown as ScorecardsApi);
    mockUseRouteRef.mockReturnValue(((params: any) => `/scorecards/${params.id}`) as any);
  });

  it('lists scorecards and filters them by name or id', async () => {
    render(
      <MemoryRouter
        initialEntries={['/scorecards']}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Routes><Route path="/scorecards/*" element={<ScorecardsPage />} /></Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByText('Production readiness')).toBeTruthy();
    expect(screen.getByText('Security baseline')).toBeTruthy();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search scorecards' }), {
      target: { value: 'SECURITY' },
    });
    expect(screen.getByText('Security baseline')).toBeTruthy();
    expect(screen.queryByText('Production readiness')).toBeNull();

    fireEvent.change(screen.getByRole('textbox', { name: 'Search scorecards' }), {
      target: { value: '1' },
    });
    expect(screen.getByText('Production readiness')).toBeTruthy();
    expect(screen.queryByText('Security baseline')).toBeNull();
  });
});
