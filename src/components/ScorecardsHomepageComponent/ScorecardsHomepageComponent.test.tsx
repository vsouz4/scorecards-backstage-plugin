/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ScorecardsHomepageComponent } from './ScorecardsHomepageComponent';

jest.mock('@backstage/core-components', () => {
  const ReactRuntime = require('react');
  return {
    Content: ({ children }: any) => ReactRuntime.createElement('main', null, children),
    Header: ({ title, subtitle }: any) => ReactRuntime.createElement('header', null,
      ReactRuntime.createElement('h1', null, title),
      ReactRuntime.createElement('p', null, subtitle),
    ),
    Page: ({ children }: any) => ReactRuntime.createElement('div', null, children),
  };
});

jest.mock('../ScorecardsPage', () => ({
  ScorecardsPage: () => React.createElement('div', null, 'Scorecards route content'),
}));

it('renders the scorecards page heading and route content', () => {
  render(<ScorecardsHomepageComponent />);
  expect(screen.getByRole('heading', { name: 'Scorecards' })).toBeTruthy();
  expect(screen.getByText('Discover useful information about your software catalog')).toBeTruthy();
  expect(screen.getByText('Scorecards route content')).toBeTruthy();
});
