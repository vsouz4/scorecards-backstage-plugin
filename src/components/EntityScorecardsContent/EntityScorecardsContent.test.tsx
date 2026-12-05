/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { useApi } from '@backstage/core-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { EntityScorecardsContent } from './EntityScorecardsContent';

jest.mock('@backstage/core-plugin-api', () => ({ ...jest.requireActual('@backstage/core-plugin-api'), useApi: jest.fn() }));
jest.mock('@backstage/plugin-catalog-react', () => ({ useEntity: jest.fn() }));

it('loads and renders the entity scorecard results', async () => {
  const getEntityScorecards = jest.fn().mockResolvedValue({ data: { scorecards: [{
    id: 1, name: 'Readiness', scorePercentage: 75, level: { name: 'Silver' },
    rules: [{ passing: true }, { passing: false }],
  }] } });
  (useApi as jest.Mock).mockReturnValue({ getEntityScorecards });
  (useEntity as jest.Mock).mockReturnValue({ entity: {
    kind: 'Component', metadata: { name: 'payments', namespace: 'finance' },
  } });

  render(<EntityScorecardsContent />);
  expect(await screen.findByText('Readiness')).toBeTruthy();
  expect(screen.getByText('75%')).toBeTruthy();
  expect(screen.getByText('Silver')).toBeTruthy();
  expect(screen.getByText('1 / 2 passing')).toBeTruthy();
  expect(getEntityScorecards).toHaveBeenCalledWith('Component', 'finance', 'payments');
});
