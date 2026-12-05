import React from 'react';
import { useAsync } from 'react-use';
import { useApi } from '@backstage/core-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { InfoCard, Progress, ResponseErrorPanel } from '@backstage/core-components';
import { Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@material-ui/core';
import { scorecardsApiRef } from '../../api';
import { Gauge } from '../Common';

/** Catalog entity content showing scorecards and their rule outcomes. */
export const EntityScorecardsContent = () => {
  const { entity } = useEntity();
  const api = useApi(scorecardsApiRef);
  const kind = entity.kind;
  const namespace = entity.metadata.namespace ?? 'default';
  const name = entity.metadata.name;
  const { value, loading, error } = useAsync(
    () => api.getEntityScorecards(kind, namespace, name),
    [api, kind, namespace, name],
  );

  if (loading) return <Progress />;
  if (error) return <ResponseErrorPanel error={error} />;
  const scorecards = value?.data.scorecards ?? [];
  return (
    <InfoCard title="Scorecards">
      {!scorecards.length ? <Typography>No scorecards are available for this entity.</Typography> : (
        <Table aria-label="Entity scorecards">
          <TableHead><TableRow><TableCell>Scorecard</TableCell><TableCell>Score</TableCell><TableCell>Level</TableCell><TableCell>Rules</TableCell></TableRow></TableHead>
          <TableBody>{scorecards.map(card => (
            <TableRow key={card.id}>
              <TableCell>{card.name}</TableCell>
              <TableCell><Gauge value={card.scorePercentage} /></TableCell>
              <TableCell>{card.level?.name ?? '—'}</TableCell>
              <TableCell>{card.rules.filter(rule => rule.passing).length} / {card.rules.length} passing</TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      )}
    </InfoCard>
  );
};
