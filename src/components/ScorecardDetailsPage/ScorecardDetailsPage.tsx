import React from 'react';
import { useAsync } from 'react-use';
import { useApi, useRouteRefParams } from '@backstage/core-plugin-api';
import {
  Content,
  EmptyState,
  InfoCard,
  Progress,
  ResponseErrorPanel,
} from '@backstage/core-components';
import {
  Box,
  Collapse,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@material-ui/core';
import CheckIcon from '@material-ui/icons/Check';
import ErrorIcon from '@material-ui/icons/Error';
import KeyboardArrowDownIcon from '@material-ui/icons/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@material-ui/icons/KeyboardArrowUp';
import StarIcon from '@material-ui/icons/Star';
import {
  scorecardsApiRef,
  ScorecardDetailsResponse,
  ScorecardEvaluationHistoryEntry,
  ScorecardsApi,
} from '../../api';
import { scorecardRouteRef } from '../../routes';
import { Gauge } from '../Common';

type Evaluation = ScorecardDetailsResponse['data']['evaluations'][number];
type EvaluationRule = Evaluation['rules'][number];
type ScorecardRule = ScorecardDetailsResponse['data']['rules'][number];
type ScorecardLevel = ScorecardDetailsResponse['data']['levels'][number];

const RuleRows = ({ rules, showPassing }: {
  rules: EvaluationRule[] | ScorecardLevel['rules'] | ScorecardRule[];
  showPassing?: boolean;
}) => (
  <Table size="small" aria-label="Rules">
    <TableBody>
      {rules.map((rule, index) => (
        <TableRow key={`${rule.name}-${index}`}>
          {showPassing && (
            <TableCell component="th" scope="row">
              {(rule as EvaluationRule).passing ? <CheckIcon color="primary" /> : <ErrorIcon color="error" />}
            </TableCell>
          )}
          <TableCell>
            <Tooltip title={'rule' in rule ? rule.rule : rule.name}>
              <Box display="flex" alignItems="center">{rule.name}</Box>
            </Tooltip>
          </TableCell>
          <TableCell>{rule.points}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

const EvaluationHistory = ({ history }: { history: ScorecardEvaluationHistoryEntry[] }) => (
  <Table size="small" aria-label="Evaluation history">
    <TableHead><TableRow><TableCell>Evaluated</TableCell><TableCell>Score</TableCell></TableRow></TableHead>
    <TableBody>
      {history.map((entry, index) => (
        <TableRow key={`${entry.evaluatedAt}-${index}`}>
          <TableCell>{new Date(entry.evaluatedAt).toLocaleString()}</TableCell>
          <TableCell><Gauge value={entry.scorePercentage} /></TableCell>
        </TableRow>
      ))}
      {!history.length && <TableRow><TableCell colSpan={2}>No evaluation history yet.</TableCell></TableRow>}
    </TableBody>
  </Table>
);

const EvaluationRow = ({ evaluation, scorecardId, api }: {
  evaluation: Evaluation;
  scorecardId: string | number;
  api: ScorecardsApi;
}) => {
  const [open, setOpen] = React.useState(false);
  const [history, setHistory] = React.useState<ScorecardEvaluationHistoryEntry[]>();
  const [historyError, setHistoryError] = React.useState<string>();
  const [historyLoading, setHistoryLoading] = React.useState(false);

  React.useEffect(() => {
    if (!open || history !== undefined) return undefined;
    let active = true;
    setHistoryLoading(true);
    api.getHistory(scorecardId, evaluation.catalog.id).then(result => {
      if (active) setHistory(result.data);
    }).catch(error => {
      if (active) setHistoryError(error instanceof Error ? error.message : String(error));
    }).finally(() => {
      if (active) setHistoryLoading(false);
    });
    return () => { active = false; };
  }, [api, evaluation.catalog.id, history, open, scorecardId]);

  const catalogTitle = evaluation.catalog.title || evaluation.catalog.name || 'Unknown catalog entity';

  return (
    <>
      <TableRow>
        <TableCell>
          <IconButton aria-label={`Expand rules and history for ${catalogTitle}`} size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell component="th" scope="row">{catalogTitle}</TableCell>
        <TableCell><Gauge value={evaluation.scorePercentage} /></TableCell>
        <TableCell>
          {evaluation.level && (
            <Tooltip title={evaluation.level.name}>
              <Box display="flex" alignItems="center">
                <StarIcon style={{ color: `#${evaluation.level.color}` }} />
              </Box>
            </Tooltip>
          )}
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={4} style={{ paddingBottom: 0, paddingTop: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box margin={1}>
              <Typography variant="subtitle2">Rules</Typography>
              <RuleRows rules={evaluation.rules} showPassing />
              <Typography variant="subtitle2">Evaluation history</Typography>
              {historyLoading && <Typography>Loading history…</Typography>}
              {historyError && <Typography color="error">Could not load history: {historyError}</Typography>}
              {history && <EvaluationHistory history={history} />}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

const LevelRow = ({ level }: { level: ScorecardLevel }) => {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <TableRow>
        <TableCell>
          <IconButton aria-label={`Expand rules for ${level.name}`} size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Tooltip title={level.name}>
            <Box display="flex" alignItems="center">
              <StarIcon style={{ color: `#${level.color}` }} />
              <Box ml={1}>{level.name}</Box>
            </Box>
          </Tooltip>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={2} style={{ paddingBottom: 0, paddingTop: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box margin={1}><RuleRows rules={level.rules} /></Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

export const ScoresTable = ({ evaluations, scorecardId }: {
  evaluations: Evaluation[];
  scorecardId: string | number;
}) => (
  <ScoreEvaluationsTable evaluations={evaluations} scorecardId={scorecardId} />
);

const ScoreEvaluationsTable = ({ evaluations, scorecardId }: {
  evaluations: Evaluation[];
  scorecardId: string | number;
}) => {
  const api = useApi(scorecardsApiRef);
  const [search, setSearch] = React.useState('');
  const filteredEvaluations = evaluations.filter(evaluation =>
    (evaluation.catalog.title || evaluation.catalog.name || '').toLowerCase().includes(search.trim().toLowerCase()),
  );
  return <>
    <TextField
      label="Search catalog entities"
      value={search}
      onChange={event => setSearch(event.target.value)}
      fullWidth
      margin="normal"
      inputProps={{ 'aria-label': 'Search catalog entities' }}
    />
    <TableContainer component={Paper}>
      <Table aria-label="Scorecard evaluations">
      <TableHead>
        <TableRow>
          <TableCell />
          <TableCell>Catalog entity</TableCell>
          <TableCell>Score</TableCell>
          <TableCell>Level</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {filteredEvaluations.map((evaluation, index) => (
          <EvaluationRow key={`${evaluation.catalog.title || evaluation.catalog.name || 'entity'}-${index}`} evaluation={evaluation} scorecardId={scorecardId} api={api} />
        ))}
        {!filteredEvaluations.length && (
          <TableRow><TableCell colSpan={4}>No catalog entities match “{search}”.</TableCell></TableRow>
        )}
      </TableBody>
      </Table>
    </TableContainer>
  </>;
};

export const LevelsTable = ({ levels }: { levels: ScorecardLevel[] }) => (
  <InfoCard title="Levels">
    <TableContainer component={Paper}>
      <Table aria-label="Scorecard levels"><TableBody>
        {levels.map((level, index) => <LevelRow key={`${level.name}-${index}`} level={level} />)}
      </TableBody></Table>
    </TableContainer>
  </InfoCard>
);

export const RulesList = ({ rules }: { rules: ScorecardRule[] }) => (
  <InfoCard title="Rules"><RuleRows rules={rules} /></InfoCard>
);

export const ScorecardDetailsPage = () => {
  const { id: scorecardId } = useRouteRefParams(scorecardRouteRef);
  const scorecardsApi = useApi(scorecardsApiRef);
  const { value, loading, error } = useAsync(
    () => scorecardsApi.getEvaluations(scorecardId),
    [scorecardsApi, scorecardId],
  );

  if (loading) return <Progress />;
  if (error) return <ResponseErrorPanel error={error} />;
  if (!value) {
    return <EmptyState missing="info" title="Scorecard not found" description="No scorecard data was returned." />;
  }

  const scorecard = value.data;
  return (
    <Content>
      <Grid container spacing={3} direction="column">
        <Grid item>
          <InfoCard title={scorecard.name}>
            <Typography variant="body1">Filter rule: {scorecard.filterRule || 'None'}</Typography>
          </InfoCard>
        </Grid>
        <Grid item>
          <Grid container direction="row" spacing={1}>
            <Grid item lg={4} xs={12}>
              {scorecard.levels.length > 0
                ? <LevelsTable levels={scorecard.levels} />
                : <RulesList rules={scorecard.rules} />}
            </Grid>
            <Grid item lg={8} xs={12}>
              <ScoresTable evaluations={scorecard.evaluations} scorecardId={scorecardId} />
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Content>
  );
};
