import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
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
  PageHeader,
  StatCard,
} from '../../components/common';
import { AssignDialog, ComplaintPillRows } from '../../components/complaints';
import { formatPriority } from '../../utils/formatters';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const entry = payload[0];
  return (
    <Box
      sx={{
        px: 1.5,
        py: 1,
        borderRadius: '10px',
        bgcolor: '#16181D',
        border: '1px solid rgba(255,255,255,0.12)',
      }}
    >
      <Typography variant="caption" display="block" sx={{ color: '#A0A4AE' }}>
        {label || entry.name}
      </Typography>
      <Typography variant="body2" fontWeight={600} sx={{ color: '#F2F3F5', fontVariantNumeric: 'tabular-nums' }}>
        {entry.value} {entry.value === 1 ? 'complaint' : 'complaints'}
      </Typography>
    </Box>
  );
}

export default function DashboardPage() {
  const theme = useTheme();
  const navigate = useNavigate();
  const notify = useNotify();
  const { tokens, semantic } = theme.palette;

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

  const stats = dashboard?.stats || { pending: 0, overdue: 0, resolved: 0, total: 0 };
  const categoryData = dashboard?.byCategory || [];
  const peakEntry = categoryData.reduce(
    (best, curr) => (!best || curr.count > best.count ? curr : best),
    null
  );
  const avgCategoryCount =
    categoryData.length > 0
      ? categoryData.reduce((sum, item) => sum + item.count, 0) / categoryData.length
      : 0;

  const priorityData = (dashboard?.byPriority || []).map((item) => ({
    name: formatPriority(item.priority),
    priority: item.priority,
    value: item.count,
    color: semantic.priority[item.priority]?.dot || tokens.textMuted,
  }));

  return (
    <>
      <PageHeader
        overline="Admin"
        title="Dashboard"
        subtitle="Complaint volume, SLA pressure, and overdue items."
        action={
          <Button variant="outlined" onClick={loadData} disabled={loading}>
            Refresh
          </Button>
        }
      />

      {loading ? (
        <Stack spacing={2}>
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
        <Stack spacing={2}>
          {/* Top row: 4 compact stat cards */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
              gap: '16px',
            }}
          >
            <StatCard label="Total complaints" value={stats.total} highlight />
            <StatCard label="Pending / Open" value={stats.pending} />
            <StatCard label="Overdue" value={stats.overdue} />
            <StatCard label="Resolved" value={stats.resolved} />
          </Box>

          {/* Bento row: wide Category bar chart + slim Priority donut */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
              gap: '16px',
              alignItems: 'stretch',
            }}
          >
            <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={1}
                    sx={{ mb: 2 }}
                  >
                    <Box>
                      <Typography variant="overline" display="block">
                        Volume
                      </Typography>
                      <Typography variant="h6">Complaints by category</Typography>
                    </Box>
                    {peakEntry && peakEntry.count > 0 && (
                      <Box
                        sx={{
                          px: 1.5,
                          py: 0.4,
                          borderRadius: 999,
                          bgcolor: '#F2F3F5',
                          color: '#0A0A0C',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Peak: {peakEntry.name}
                      </Box>
                    )}
                  </Stack>

                  {categoryData.length === 0 ? (
                    <Box sx={{ py: 7 }}>
                      <Typography variant="body2" color="text.secondary">
                        No category data available.
                      </Typography>
                    </Box>
                  ) : (
                    <Box sx={{ width: '100%', height: 260 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={categoryData}
                          margin={{ top: 12, right: 12, left: -18, bottom: 4 }}
                        >
                          <defs>
                            <linearGradient id="amberBarGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#F7C04A" />
                              <stop offset="100%" stopColor="#D98A0B" />
                            </linearGradient>
                            <linearGradient id="steelDarkBarGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#2F3542" />
                              <stop offset="100%" stopColor="#1B1E26" />
                            </linearGradient>
                          </defs>
                          <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: tokens.textSecondary, fontSize: 12 }}
                          />
                          <YAxis
                            allowDecimals={false}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: tokens.textMuted, fontSize: 12 }}
                          />
                          <RechartsTooltip
                            content={<CustomTooltip />}
                            cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                          />
                          {avgCategoryCount > 0 && (
                            <ReferenceLine
                              y={avgCategoryCount}
                              stroke="rgba(255,255,255,0.22)"
                              strokeDasharray="4 4"
                            />
                          )}
                          <Bar dataKey="count" radius={[10, 10, 4, 4]} maxBarSize={44}>
                            {categoryData.map((entry, idx) => (
                              <Cell
                                key={`${entry.name}-${idx}`}
                                fill={
                                  peakEntry && entry.name === peakEntry.name && entry.count > 0
                                    ? 'url(#amberBarGrad)'
                                    : 'url(#steelDarkBarGrad)'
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

            <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
                  <Typography variant="overline" display="block">
                    Open queue
                  </Typography>
                  <Typography variant="h6" sx={{ mb: 1.5 }}>
                    Unresolved by priority
                  </Typography>

                  {priorityData.length === 0 ? (
                    <Box sx={{ py: 7 }}>
                      <Typography variant="body2" color="text.secondary">
                        No unresolved complaints.
                      </Typography>
                    </Box>
                  ) : (
                    <>
                      <Box sx={{ width: '100%', height: 195 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={priorityData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={58}
                              outerRadius={76}
                              paddingAngle={3}
                              stroke="none"
                            >
                              {priorityData.map((entry) => (
                                <Cell key={entry.priority} fill={entry.color} />
                              ))}
                            </Pie>
                            <RechartsTooltip content={<CustomTooltip />} />
                          </PieChart>
                        </ResponsiveContainer>
                      </Box>

                      <Stack spacing={1} sx={{ mt: 1 }}>
                        {priorityData.map((item) => (
                          <Stack
                            key={item.priority}
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Box
                                component="span"
                                sx={{
                                  width: 7,
                                  height: 7,
                                  borderRadius: '50%',
                                  bgcolor: item.color,
                                }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                {item.name}
                              </Typography>
                            </Stack>
                            <Typography
                              variant="caption"
                              fontWeight={600}
                              sx={{ color: tokens.textPrimary, fontVariantNumeric: 'tabular-nums' }}
                            >
                              {item.value}
                            </Typography>
                          </Stack>
                        ))}
                      </Stack>
                    </>
                  )}
                </CardContent>
              </Card>
          </Box>

          {/* Needs attention section */}
          <Box sx={{ pt: 1 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="baseline"
              sx={{ mb: 1.25 }}
            >
              <Box>
                <Typography variant="overline" display="block">
                  Needs attention
                </Typography>
                <Typography variant="h6">
                  Overdue complaints ({overdueList.length})
                </Typography>
              </Box>
              <Button
                size="small"
                variant="outlined"
                onClick={() => navigate('/complaints?overdue=true')}
              >
                View all
              </Button>
            </Stack>

            {overdueList.length === 0 ? (
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    No overdue complaints right now.
                  </Typography>
                </CardContent>
              </Card>
            ) : (
              <ComplaintPillRows
                complaints={overdueList}
                showAssignee
                renderAction={(complaint) =>
                  !complaint.assigned_to ? (
                    <Button
                      size="small"
                      variant="contained"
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
                  )
                }
              />
            )}
          </Box>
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
