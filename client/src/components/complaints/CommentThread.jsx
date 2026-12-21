import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import { addComplaintComment } from '../../api/complaints';
import { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { formatRelativeTime, formatRole, getInitials } from '../../utils/formatters';

export default function CommentThread({ complaintId, comments = [], onCommentAdded }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { user } = useAuth();
  const notify = useNotify();

  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;

    setSubmitting(true);
    try {
      const data = await addComplaintComment(complaintId, trimmed);
      // Backend returns { id, body, kind, created_at }; enrich with current user info
      const newComment = {
        ...data.comment,
        full_name: user?.full_name || 'You',
        role: user?.role || 'resident',
      };
      onCommentAdded(newComment);
      setBody('');
      notify.success('Comment posted.');
    } catch (err) {
      notify.error(getErrorMessage(err, 'Failed to post comment.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardContent sx={{ p: { xs: 2.25, sm: 3 } }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
          <ForumOutlinedIcon color="primary" fontSize="small" />
          <Typography variant="h6">Comments ({comments.length})</Typography>
        </Stack>

        {comments.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
            No comments yet. Add an update or question below.
          </Typography>
        ) : (
          <Stack spacing={1.75} sx={{ mb: 2.5 }}>
            {comments.map((comment) => {
              const isResolution = comment.kind === 'resolution_note';
              const resolvedColor = theme.palette.semantic.status.resolved;

              return (
                <Paper
                  key={comment.id}
                  elevation={0}
                  sx={{
                    p: 2,
                    borderRadius: 2.5,
                    border: `1px solid ${
                      isResolution
                        ? alpha(resolvedColor.main, isDark ? 0.5 : 0.35)
                        : theme.palette.divider
                    }`,
                    backgroundColor: isResolution
                      ? isDark
                        ? alpha(resolvedColor.main, 0.14)
                        : resolvedColor.light
                      : alpha(theme.palette.background.default, isDark ? 0.45 : 0.65),
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Avatar
                      sx={{
                        width: 34,
                        height: 34,
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        bgcolor: isResolution
                          ? resolvedColor.main
                          : theme.palette.primary.main,
                      }}
                    >
                      {isResolution ? (
                        <CheckCircleOutlineRoundedIcon fontSize="small" />
                      ) : (
                        getInitials(comment.full_name)
                      )}
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        flexWrap="wrap"
                        useFlexGap
                        sx={{ mb: 0.75 }}
                      >
                        <Typography variant="subtitle2" fontWeight={600}>
                          {comment.full_name}
                        </Typography>
                        <Chip
                          label={formatRole(comment.role)}
                          size="small"
                          variant="outlined"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                        {isResolution && (
                          <Chip
                            icon={
                              <CheckCircleOutlineRoundedIcon
                                sx={{ fontSize: '14px !important', color: 'inherit !important' }}
                              />
                            }
                            label="Resolution note"
                            size="small"
                            sx={{
                              height: 22,
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              bgcolor: alpha(resolvedColor.main, isDark ? 0.25 : 0.16),
                              color: isDark ? '#86efac' : resolvedColor.text,
                            }}
                          />
                        )}
                        <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto' }}>
                          {formatRelativeTime(comment.created_at)}
                        </Typography>
                      </Stack>

                      <Typography
                        variant="body2"
                        sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                      >
                        {comment.body}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        )}

        <Divider sx={{ my: 2 }} />

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={1.5}>
            <TextField
              label="Add a comment"
              placeholder="Write an update or ask a question..."
              multiline
              minRows={2}
              maxRows={5}
              fullWidth
              value={body}
              onChange={(e) => setBody(e.target.value)}
              disabled={submitting}
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={!body.trim() || submitting}
                startIcon={
                  submitting ? (
                    <CircularProgress size={16} color="inherit" />
                  ) : (
                    <SendRoundedIcon />
                  )
                }
              >
                {submitting ? 'Posting...' : 'Post comment'}
              </Button>
            </Box>
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}
