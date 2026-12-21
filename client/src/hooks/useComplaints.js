import { useCallback, useEffect, useState } from 'react';
import { getComplaintById, getComplaints } from '../api/complaints';
import { getErrorMessage } from '../api/axios';

export function useComplaints(filters = {}) {
  const { status = '', priority = '', category_id = '', overdue = '' } = filters;

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getComplaints({ status, priority, category_id, overdue });
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load complaints.'));
    } finally {
      setLoading(false);
    }
  }, [status, priority, category_id, overdue]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  return { complaints, loading, error, refetch: fetchComplaints };
}

export function useComplaint(id) {
  const [complaint, setComplaint] = useState(null);
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const fetchComplaint = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    setNotFound(false);
    try {
      const data = await getComplaintById(id);
      setComplaint(data.complaint || null);
      setComments(data.comments || []);
      setHistory(data.history || []);
    } catch (err) {
      const httpStatus = err?.response?.status;
      if (httpStatus === 404 || httpStatus === 400) {
        setNotFound(true);
        setComplaint(null);
      } else {
        setError(getErrorMessage(err, 'Failed to load complaint details.'));
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchComplaint();
  }, [fetchComplaint]);

  return {
    complaint,
    setComplaint,
    comments,
    setComments,
    history,
    setHistory,
    loading,
    error,
    notFound,
    refetch: fetchComplaint,
  };
}
