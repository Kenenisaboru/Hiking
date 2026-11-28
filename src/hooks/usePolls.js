import { useState, useEffect, useCallback } from 'react';
import { getPolls, votePoll } from '../services/api';

export function usePolls() {
  const [polls, setPolls] = useState([]);
  const [userVotes, setUserVotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPolls();
      setPolls(data.polls);
      setUserVotes(data.userVotes);
    } catch (err) {
      setError(err.message || 'Failed to load polls');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const castVote = useCallback(async (pollId, optionId) => {
    setError(null);
    try {
      const data = await votePoll(pollId, optionId);
      setPolls(data.polls);
      setUserVotes(data.userVotes);
    } catch (err) {
      setError(err.message || 'Failed to submit vote');
    }
  }, []);

  return { polls, userVotes, loading, error, reload: load, castVote };
}
