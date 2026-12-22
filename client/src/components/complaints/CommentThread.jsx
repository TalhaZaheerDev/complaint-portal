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
  Stack,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { addComplaintComment } from '../../api/complaints';
import { getErrorMessage } from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useNotify } from '../../context/NotificationContext';
import { formatRelativeTime, formatRole, getInitials } from '../../utils/formatters';
import { FormField } from '../common';

export default function CommentThread({ complaintId, comments = [], onCommentAdded }) {
  const theme = useTheme();
  const { tokens } = theme.palette;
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
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h6">Comments</Typography>
          <Typography variant="caption" sx={{ color: tokens.textMuted, fontVariantNumeric: 'tabular-nums' }}>
            {comments.length}
          </Typography>
        </Stack>

        {comments.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 1.5 }}>
            No comments yet.
          </Typography>
        ) : (
          <Stack spacing={1.25} sx={{ mb: 2 }}>
            {comments.map((comment) => {
              const isResolution = comment.kind === 'resolution_note';

              return (
                <Box
                  key={comment.id}
                  sx={{
                    p: 1.75,
                    borderRadius: '14px',
                    backgroundColor: tokens.inner,
                    border: `1px solid ${tokens.border}`,
                    borderLeft: isResolution
                      ? `3px solid ${tokens.amberStart}`
                      : `1px solid ${tokens.border}`,
                  }}
                >
                  {isResolution && (
                    <Typography
                      variant="overline"
                      display="block"
                      sx={{ color: tokens.amberStart, mb: 0.75, lineHeight: 1.2 }}
                    >
                      Resolution
                    </Typography>
                  )}
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Avatar
                      sx={{
                        width: 28,
                        height: 28,
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        bgcolor: tokens.pillBg,
                        color: tokens.textPrimary,
                        border: `1px solid ${
                          isResolution ? tokens.amberStart : tokens.borderHover
                        }`,
                      }}
                    >
                      {getInitials(comment.full_name)}
                    </Avatar>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        flexWrap="wrap"
                        useFlexGap
                        sx={{ mb: 0.5 }}
                      >
                        <Typography variant="body2" fontWeight={500}>
                          {comment.full_name}
                        </Typography>
                        <Chip
                          label={formatRole(comment.role)}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.7rem',
                            bgcolor: tokens.pillBg,
                            color: tokens.textSecondary,
                            border: `1px solid ${tokens.border}`,
                          }}
                        />
                        <Typography variant="caption" sx={{ color: tokens.textMuted, ml: 'auto' }}>
                          {formatRelativeTime(comment.created_at)}
                        </Typography>
                      </Stack>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                      >
                        {comment.body}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}

        <Divider sx={{ my: 2 }} />

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={1.5}>
            <FormField label="Add a comment" htmlFor="complaint-comment-input">
              <TextField
                id="complaint-comment-input"
                placeholder="Write an update..."
                multiline
                minRows={2}
                maxRows={5}
                fullWidth
                value={body}
                onChange={(e) => setBody(e.target.value)}
                disabled={submitting}
              />
            </FormField>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                size="small"
                disabled={!body.trim() || submitting}
                startIcon={submitting ? <CircularProgress size={13} color="inherit" /> : null}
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
