import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import TaskAltRoundedIcon from '@mui/icons-material/TaskAltRounded';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { getDashboard } from '../../api/dashboard';
import { getComplaints } from '../../api/complaints';
import { getMeta } from '../../api/meta';
import { getErrorMessage } from '../../api/axios';
import { useNotify } from '../../context/NotificationContext';
import {
  EmptyState,
  LoadingSkeleton,
  OverdueBadge,
  PageHeader,
  PriorityChip,
  StatCard,
  StatusChip,
} from '../../components/common';
import { AssignDialog } from '../../components/complaints';
import { formatDate, formatPriority } from '../../utils/formatters';

export default function DashboardPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const notify = useNotify();

  const [dashboard, setDashboard] = useState(null);
  const [overdueList, setOverdueList] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [assignTarget, setAssignTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashData, overdueData, metaData] = await Promise.all([
        getDashboard(),
        getComplaints({ overdue: 'true' }),
        getMeta(),
      ]);
      setDashboard(dashData);
      setOverdueList(overdueData.complaints || []);
      setStaffList(metaData.staff || []);
    } catch (err) {
      const msg = getErrorMessage(err, 'Failed to load dashboard data.');
      setError(msg);
      notify.error(msg);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const priorityData = (dashboard?.byPriority || []).map((item) => ({
    name: formatPriority(item.priority),
    priority: item.priority,
    count: item.count,
    color:
      theme.palette.semantic?.priority?.[item.priority]?.main ||
      theme.palette.primary.main,
  }));

  const categoryData = dashboard?.byCategory || [];
  const stats = dashboard?.stats || { pending: 0, overdue: 0, resolved: 0, total: 0 };

  const tooltipStyle = {
    backgroundColor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 8,
    color: theme.palette.text.primary,
  };

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of maintenance performance and complaints needing attention."
        action={
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<RefreshRoundedIcon />}
            onClick={loadData}
            disabled={loading}
            fullWidth
          >
            Refresh
          </Button>
        }
      />

      {loading ? (
        <Stack spacing={3}>
          <LoadingSkeleton variant="card" cards={4} />
          <LoadingSkeleton variant="table" rows={5} />
        </Stack>
      ) : error ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={loadData}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : (
        <Stack spacing={3}>
          {/* KPI Cards */}
          <Grid container spacing={2}>
            <Grid item xs={6} md={3}>
              <StatCard
                icon={PendingActionsRoundedIcon}
                label="Pending / Open"
                value={stats.pending}
                color="warning"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                icon={WarningAmberRoundedIcon}
                label="Overdue"
                value={stats.overdue}
                color="error"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                icon={TaskAltRoundedIcon}
                label="Resolved"
                value={stats.resolved}
                color="success"
              />
            </Grid>
            <Grid item xs={6} md={3}>
              <StatCard
                icon={AssessmentOutlinedIcon}
                label="Total Complaints"
                value={stats.total}
                color="primary"
              />
            </Grid>
          </Grid>

          {/* Charts */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} md={5}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
                  <Typography variant="h6" gutterBottom>
                    Unresolved by priority
                  </Typography>
                  {priorityData.length === 0 ? (
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        No unresolved complaints right now.
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ width: '100%', height: 280 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={priorityData}
                            dataKey="count"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={62}
                            outerRadius={95}
                            paddingAngle={3}
                          >
                            {priorityData.map((entry) => (
                              <Cell key={entry.priority} fill={entry.color} />
                            ))}
                          </Pie>
                          <RechartsTooltip contentStyle={tooltipStyle} />
                          <Legend
                            wrapperStyle={{
                              color: theme.palette.text.secondary,
                              fontSize: 13,
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={7}>
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
                  <Typography variant="h6" gutterBottom>
                    Complaints by category
                  </Typography>
                  {categoryData.length === 0 ? (
                    <Box sx={{ py: 6, textAlign: 'center' }}>
                      <Typography variant="body2" color="text.secondary">
                        No category data available yet.
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ width: '100%', height: 280 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={categoryData}
                          layout="vertical"
                          margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke={theme.palette.divider}
                            horizontal={false}
                          />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                            tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={100}
                            tick={{ fill: theme.palette.text.secondary, fontSize: 12 }}
                          />
                          <RechartsTooltip contentStyle={tooltipStyle} />
                          <Bar
                            dataKey="count"
                            name="Complaints"
                            fill={theme.palette.primary.main}
                            radius={[0, 6, 6, 0]}
                            barSize={24}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Needs attention table (overdue complaints) */}
          <Card>
            <CardContent sx={{ p: { xs: 2.25, sm: 3 }, pb: 1 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <WarningAmberRoundedIcon color="error" fontSize="small" />
                  <Typography variant="h6">
                    Needs attention ({overdueList.length})
                  </Typography>
                </Stack>
                <Button
                  size="small"
                  onClick={() => navigate('/complaints?overdue=true')}
                >
                  View all
                </Button>
              </Stack>
            </CardContent>

            {overdueList.length === 0 ? (
              <Box sx={{ px: 3, pb: 3 }}>
                <EmptyState
                  icon={CheckCircleOutlineRoundedIcon}
                  title="No overdue complaints"
                  description="All active complaints are currently within their SLA deadlines."
                />
              </Box>
            ) : (
              <TableContainer>
                <Table size="small" aria-label="Overdue complaints table">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>ID</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Priority</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Due</TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>Assignee</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 600 }}>
                        Action
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {overdueList.map((complaint) => (
                      <TableRow
                        key={complaint.id}
                        hover
                        sx={{ cursor: 'pointer' }}
                        onClick={() => navigate(`/complaints/${complaint.id}`)}
                      >
                        <TableCell>#{complaint.id}</TableCell>
                        <TableCell sx={{ maxWidth: 260 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {complaint.title}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <PriorityChip priority={complaint.priority} />
                        </TableCell>
                        <TableCell>
                          <StatusChip status={complaint.status} />
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <Typography variant="body2" color="error.main" fontWeight={600} noWrap>
                              {formatDate(complaint.due_at)}
                            </Typography>
                            <OverdueBadge />
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {complaint.assigned_name || 'Unassigned'}
                          </Typography>
                        </TableCell>
                        <TableCell
                          align="right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {!complaint.assigned_to ? (
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<PersonAddAlt1RoundedIcon />}
                              onClick={() => setAssignTarget(complaint)}
                            >
                              Assign
                            </Button>
                          ) : (
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => navigate(`/complaints/${complaint.id}`)}
                            >
                              View
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Card>
        </Stack>
      )}

      <AssignDialog
        open={Boolean(assignTarget)}
        complaint={assignTarget}
        staffList={staffList}
        onClose={() => setAssignTarget(null)}
        onAssigned={loadData}
      />
    </>
  );
}
