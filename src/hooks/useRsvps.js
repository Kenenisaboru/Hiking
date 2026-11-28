import { useState, useEffect, useCallback, useMemo } from 'react';
import { getRsvps, addRsvp, updateRsvp, getMyRsvpId } from '../services/api';

export function useRsvps() {
  const [rsvps, setRsvps] = useState([]);
  const [myRsvpId, setMyRsvpId] = useState(() => getMyRsvpId());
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

  const myRsvp = useMemo(
    () => (myRsvpId ? rsvps.find((r) => r.id === myRsvpId) || null : null),
    [rsvps, myRsvpId]
  );

  const submitRsvp = useCallback(
    async (payload) => {
      setSubmitting(true);
      setError(null);
      try {
        if (myRsvpId && rsvps.some((r) => r.id === myRsvpId)) {
          const updated = await updateRsvp(myRsvpId, payload);
          setRsvps((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
          return updated;
        }
        const created = await addRsvp(payload);
        setMyRsvpId(created.id);
        setRsvps((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err.message || 'Failed to save RSVP');
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [myRsvpId, rsvps]
  );

  return { rsvps, myRsvp, loading, error, submitting, reload: load, submitRsvp };
}
