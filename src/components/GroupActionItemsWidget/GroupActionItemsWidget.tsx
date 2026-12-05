import React from 'react';
import { useAsync } from 'react-use';
import { useApi } from '@backstage/core-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { InfoCard, Progress, ResponseErrorPanel } from '@backstage/core-components';
import { Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography } from '@material-ui/core';
import { scorecardsApiRef } from '../../api';
import { Gauge } from '../Common';

/** Group catalog content listing remediation items from failed scorecard rules. */
export const GroupActionItemsWidget = () => {
  const { entity } = useEntity();
  const api = useApi(scorecardsApiRef);
  const namespace = entity.metadata.namespace ?? 'default';
  const name = entity.metadata.name;
  const { value, loading, error } = useAsync(
    () => api.getGroupActionItems(namespace, name),
    [api, namespace, name],
  );

  if (loading) return <Progress />;
  if (error) return <ResponseErrorPanel error={error} />;
  const items = value?.data.actionItems ?? [];
  return (
    <InfoCard title="Scorecard action items">
      {!items.length ? <Typography>No failing scorecard rules for this group.</Typography> : (
        <Table aria-label="Group scorecard action items">
          <TableHead><TableRow><TableCell>Entity</TableCell><TableCell>Scorecard</TableCell><TableCell>Score</TableCell><TableCell>Action items</TableCell></TableRow></TableHead>
          <TableBody>{items.map((item, index) => (
            <TableRow key={`${item.entity.id}-${item.scorecard.id}-${index}`}>
              <TableCell>{item.entity.title || `${item.entity.kind}:${item.entity.namespace}/${item.entity.name}`}</TableCell>
              <TableCell>{item.scorecard.name}</TableCell>
              <TableCell><Gauge value={item.scorePercentage} /></TableCell>
              <TableCell><Tooltip title={item.rule.description}><Typography>{item.rule.name}</Typography></Tooltip></TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      )}
    </InfoCard>
  );
};
