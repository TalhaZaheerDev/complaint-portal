import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  Typography,
  alpha,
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
  const maxCategoryCount = Math.max(0, ...categoryData.map((d) => d.count));
  const stats = dashboard?.stats || { pending: 0, overdue: 0, resolved: 0, total: 0 };

  const tooltipStyle = {
    backgroundColor: theme.palette.surfaces.tooltipBg,
    border: `1px solid ${alpha('#FFFFFF', 0.14)}`,
    borderRadius: 12,
    color: theme.palette.surfaces.tooltipText,
    boxShadow: '0 10px 26px rgba(11, 31, 58, 0.28)',
  };

  const tooltipItemStyle = {
    color: theme.palette.surfaces.tooltipText,
  };

  const tooltipLabelStyle = {
    color: alpha('#FFFFFF', 0.78),
    fontWeight: 600,
    marginBottom: 4,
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
                variant="hero"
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
                          <RechartsTooltip
                            contentStyle={tooltipStyle}
                            itemStyle={tooltipItemStyle}
                            labelStyle={tooltipLabelStyle}
                          />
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
                          <defs>
                            <pattern
                              id="blueStripePattern"
                              width="8"
                              height="8"
                              patternUnits="userSpaceOnUse"
                              patternTransform="rotate(45)"
                            >
                              <rect
                                width="8"
                                height="8"
                                fill={alpha(theme.palette.brand.blue, 0.10)}
                              />
                              <line
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="8"
                                stroke={theme.palette.surfaces.chartBarPatternColor}
                                strokeWidth="3.5"
                              />
                            </pattern>
                          </defs>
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
                          <RechartsTooltip
                            contentStyle={tooltipStyle}
                            itemStyle={tooltipItemStyle}
                            labelStyle={tooltipLabelStyle}
                            cursor={{ fill: alpha(theme.palette.brand.blue, 0.06) }}
                          />
                          <Bar
                            dataKey="count"
                            name="Complaints"
                            radius={[0, 8, 8, 0]}
                            barSize={24}
                          >
                            {categoryData.map((entry, idx) => (
                              <Cell
                                key={`${entry.name}-${idx}`}
                                fill={
                                  entry.count === maxCategoryCount && maxCategoryCount > 0
                                    ? theme.palette.surfaces.chartBarHighlight
                                    : 'url(#blueStripePattern)'
                                }
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Needs attention card (dark navy surface with white pill rows + ice-blue Assign button) */}
          <Card
            sx={{
              backgroundColor: theme.palette.surfaces.navyCardBg,
              backgroundImage: `linear-gradient(135deg, ${theme.palette.surfaces.heroSheen} 0%, ${theme.palette.surfaces.navyCardBg} 55%)`,
              color: theme.palette.surfaces.navyCardText,
              border: `1px solid ${alpha('#FFFFFF', 0.10)}`,
              backdropFilter: 'none',
              boxShadow: '0 14px 34px rgba(11, 31, 58, 0.24)',
            }}
          >
            <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <WarningAmberRoundedIcon sx={{ color: theme.palette.surfaces.heroAccent }} fontSize="small" />
                  <Typography variant="h6" sx={{ color: '#FFFFFF' }}>
                    Needs attention ({overdueList.length})
                  </Typography>
                </Stack>
                <Button
                  size="small"
                  onClick={() => navigate('/complaints?overdue=true')}
                  sx={{
                    backgroundColor: alpha('#FFFFFF', 0.10),
                    color: '#FFFFFF',
                    '&:hover': {
                      backgroundColor: alpha('#FFFFFF', 0.18),
                    },
                  }}
                >
                  View all
                </Button>
              </Stack>

              {overdueList.length === 0 ? (
                <Box
                  sx={{
                    py: 5,
                    px: 3,
                    textAlign: 'center',
                    borderRadius: 4,
                    border: `1px dashed ${alpha('#FFFFFF', 0.2)}`,
                  }}
                >
                  <CheckCircleOutlineRoundedIcon
                    sx={{ fontSize: 32, color: theme.palette.surfaces.heroAccent, mb: 1 }}
                  />
                  <Typography variant="subtitle1" fontWeight={600} sx={{ color: '#FFFFFF' }}>
                    No overdue complaints
                  </Typography>
                  <Typography variant="body2" sx={{ color: alpha('#FFFFFF', 0.72) }}>
                    All active complaints are currently within their SLA deadlines.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1.25}>
                  {overdueList.map((complaint) => (
                    <Box
                      key={complaint.id}
                      tabIndex={0}
                      role="link"
                      onClick={() => navigate(`/complaints/${complaint.id}`)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          navigate(`/complaints/${complaint.id}`);
                        }
                      }}
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: 1.5,
                        px: 2.25,
                        py: 1.5,
                        borderRadius: '16px',
                        cursor: 'pointer',
                        backgroundColor: theme.palette.surfaces.navyCardRowBg,
                        border: `1px solid ${alpha('#FFFFFF', 0.08)}`,
                        transition: 'background-color 150ms ease',
                        '&:hover': {
                          backgroundColor: alpha('#FFFFFF', 0.11),
                        },
                      }}
                    >
                      <Typography variant="body2" sx={{ color: alpha('#FFFFFF', 0.68), fontWeight: 600, minWidth: 38 }}>
                        #{complaint.id}
                      </Typography>

                      <Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} noWrap sx={{ color: '#FFFFFF' }}>
                          {complaint.title}
                        </Typography>
                        <Typography variant="caption" sx={{ color: alpha('#FFFFFF', 0.68) }} noWrap display="block">
                          {complaint.assigned_name || 'Unassigned'} &middot; Due {formatDate(complaint.due_at)}
                        </Typography>
                      </Box>

                      <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
                        <PriorityChip priority={complaint.priority} />
                        <StatusChip status={complaint.status} />
                        <OverdueBadge />
                      </Stack>

                      <Box onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                        {!complaint.assigned_to ? (
                          <Button
                            size="small"
                            startIcon={<PersonAddAlt1RoundedIcon />}
                            onClick={() => setAssignTarget(complaint)}
                            sx={{
                              backgroundColor: theme.palette.surfaces.heroAccent,
                              color: theme.palette.brand.navy,
                              fontWeight: 700,
                              '&:hover': {
                                backgroundColor: alpha(theme.palette.surfaces.heroAccent, 0.88),
                                transform: 'translateY(-1px)',
                              },
                            }}
                          >
                            Assign
                          </Button>
                        ) : (
                          <Button
                            size="small"
                            onClick={() => navigate(`/complaints/${complaint.id}`)}
                            sx={{
                              backgroundColor: alpha('#FFFFFF', 0.12),
                              color: '#FFFFFF',
                              '&:hover': {
                                backgroundColor: alpha('#FFFFFF', 0.2),
                              },
                            }}
                          >
                            View
                          </Button>
                        )}
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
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
