import { useState, useEffect, useCallback } from 'react';
import { getRsvps, addRsvp } from '../services/api';

export function useRsvps() {
  const [rsvps, setRsvps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getRsvps();
      setRsvps(data);
    } catch (err) {
      setError(err.message || 'Failed to load RSVPs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submitRsvp = useCallback(async (payload) => {
    setSubmitting(true);
    setError(null);
    try {
      const created = await addRsvp(payload);
      setRsvps((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      setError(err.message || 'Failed to save RSVP');
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, []);

  return { rsvps, loading, error, submitting, reload: load, submitRsvp };
}
