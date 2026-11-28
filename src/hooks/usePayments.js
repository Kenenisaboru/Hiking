import { useState, useEffect, useCallback } from 'react';
import {
  getPayments,
  getMyPayments,
  submitPayment,
  updatePaymentStatus,
  getPaymentSummary,
} from '../services/api';

export function usePayments() {
  const [payments, setPayments] = useState([]);
  const [myPayments, setMyPayments] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [all, mine, stats] = await Promise.all([
        getPayments(),
        getMyPayments(),
        getPaymentSummary(),
      ]);
      setPayments(all);
      setMyPayments(mine);
      setSummary(stats);
    } catch (err) {
      setError(err.message || 'Failed to load payments data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sendPayment = useCallback(async (payload) => {
    setSubmitting(true);
    setError(null);
    try {
      const created = await submitPayment(payload);
      setMyPayments((prev) => [created, ...prev]);
      setPayments((prev) => [created, ...prev]);
      const updatedSummary = await getPaymentSummary();
      setSummary(updatedSummary);
      return created;
    } catch (err) {
      setError(err.message || 'Payment submission failed');
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const changeStatus = useCallback(async (paymentId, status, note = '') => {
    setError(null);
    try {
      const updated = await updatePaymentStatus(paymentId, status, note);
      setPayments((prev) => prev.map((p) => (p.id === paymentId ? updated : p)));
      setMyPayments((prev) => prev.map((p) => (p.id === paymentId ? updated : p)));
      const updatedSummary = await getPaymentSummary();
      setSummary(updatedSummary);
      return updated;
    } catch (err) {
      setError(err.message || 'Failed to update payment status');
      throw err;
    }
  }, []);

  return {
    payments,
    myPayments,
    summary,
    loading,
    error,
    submitting,
    reload: load,
    sendPayment,
    changeStatus,
  };
}
