/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { Gauge, getProgressColor } from './Gauge';

describe('getProgressColor', () => {
  it.each([
    [0, '#c92920'],
    [24, '#c92920'],
    [25, '#faa716'],
    [50, '#cfd43b'],
    [70, '#7bd667'],
    [100, '#2ba327'],
  ])('uses the expected color at %i%%', (score, color) => {
    expect(getProgressColor(score)).toBe(color);
  });
});

describe('Gauge', () => {
  it('renders a rounded percentage label', () => {
    render(<Gauge value={74.6} />);
    expect(screen.getByText('75%')).toBeTruthy();
  });

  it('clamps out-of-range and invalid values safely', () => {
    const { rerender } = render(<Gauge value={140} />);
    expect(screen.getByText('100%')).toBeTruthy();
    rerender(<Gauge value={Number.NaN} />);
    expect(screen.getByText('0%')).toBeTruthy();
  });
});
