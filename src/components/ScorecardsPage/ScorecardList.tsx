import React from 'react';
import {
  Grid,
  Card,
  CardActions,
  CardContent,
  Typography,
  TextField,
} from '@material-ui/core';
import { useAsync } from 'react-use';
import {
  Button,
  Content,
  ItemCardGrid,
  ItemCardHeader,
  EmptyState,
  Progress,
  WarningPanel,
} from '@backstage/core-components';
import { useRouteRef } from '@backstage/core-plugin-api';
import { scorecardRouteRef } from '../../routes';
import { scorecardsApiRef } from '../../api';
import type { ScorecardSummary } from '../../api';
import { useApi } from '@backstage/core-plugin-api';
import { useState } from 'react';

export const ScorecardList = () => {
  const [search, setSearch] = useState('');
  const scorecardRef = useRouteRef(scorecardRouteRef);
  const scorecardsApi = useApi(scorecardsApiRef);
  const {
    value: scorecards,
    loading,
    error,
  } = useAsync(async () => {
      return scorecardsApi.getScorecards();
  }, []);

  if (loading) {
    return <Progress />;
  }

  if (error) {
    return (
      <WarningPanel severity="error" title="Could not load Scorecards.">
        {error.message}
      </WarningPanel>
    );
  }

  if (!scorecards?.data?.length) {
    return (
      <EmptyState
        missing="info"
        title="No scorecards to display"
        description="You haven't added any scorecards yet."
      />
    );
  }

  const filteredScorecards = scorecards.data.filter((scorecard: ScorecardSummary) =>
    `${scorecard.name} ${scorecard.id}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <Content>
      <Grid container direction="column">
        <Grid item>
          <TextField
            label="Search scorecards"
            value={search}
            onChange={event => setSearch(event.target.value)}
            fullWidth
            margin="normal"
            inputProps={{ 'aria-label': 'Search scorecards' }}
          />
        </Grid>
        <Grid item lg={12}>
          <ItemCardGrid>
          {filteredScorecards.map((scorecard: ScorecardSummary) => (
            <Card key={scorecard.id}>
              <ItemCardHeader title={scorecard.name || `Scorecard #${scorecard.id}`} />
              <CardContent>
                <Typography color="textSecondary">Scorecard #{scorecard.id}</Typography>
              </CardContent>
              <CardActions>
                <Button to={scorecardRef({ id: `${scorecard.id}` })} color="primary">
                  Details
                </Button>
              </CardActions>
            </Card>
          ))}
          {!filteredScorecards.length && (
            <Typography color="textSecondary">No scorecards match “{search}”.</Typography>
          )}
          </ItemCardGrid>
        </Grid>
      </Grid>
    </Content>
  );
};
