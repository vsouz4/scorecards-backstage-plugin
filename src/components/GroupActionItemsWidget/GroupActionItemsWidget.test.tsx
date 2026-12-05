/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { useApi } from '@backstage/core-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { GroupActionItemsWidget } from './GroupActionItemsWidget';

jest.mock('@backstage/core-plugin-api', () => ({ ...jest.requireActual('@backstage/core-plugin-api'), useApi: jest.fn() }));
jest.mock('@backstage/plugin-catalog-react', () => ({ useEntity: jest.fn() }));

it('loads and renders action items for the current catalog group', async () => {
  const getGroupActionItems = jest.fn().mockResolvedValue({ data: { actionItems: [{
    entity: { id: 4, kind: 'Component', namespace: 'default', name: 'payments', title: 'Payments' },
    scorecard: { id: 2, name: 'Security' }, scorePercentage: 50,
    rule: { id: 8, name: 'Has owner', description: 'spec.owner exists', points: 5 },
  }] } });
  (useApi as jest.Mock).mockReturnValue({ getGroupActionItems });
  (useEntity as jest.Mock).mockReturnValue({ entity: {
    kind: 'Group', metadata: { name: 'platform', namespace: 'default' },
  } });

  render(<GroupActionItemsWidget />);
  expect(await screen.findByText('Payments')).toBeTruthy();
  expect(screen.getByText('Security')).toBeTruthy();
  expect(screen.getByText('Has owner')).toBeTruthy();
  expect(getGroupActionItems).toHaveBeenCalledWith('default', 'platform');
});
