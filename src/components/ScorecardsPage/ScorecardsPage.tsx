import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { ScorecardDetailsPage } from '../ScorecardDetailsPage';
import { ScorecardList } from './ScorecardList';

/** Routes scorecard list and detail views without fetching the list twice. */
export const ScorecardsPage = () => (
  <Routes>
    <Route path=":id" element={<ScorecardDetailsPage />} />
    <Route path="*" element={<ScorecardList />} />
  </Routes>
);
