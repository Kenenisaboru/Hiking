import { useState, useEffect, useCallback } from 'react';
import {
  getChecklist,
  toggleChecklistItem,
  addChecklistItem,
  removeChecklistItem,
} from '../services/api';

export function useChecklist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getChecklist();
      setItems(data);
    } catch (err) {
      setError(err.message || 'Failed to load checklist');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleItem = useCallback(async (itemId) => {
    setError(null);
    try {
      const updated = await toggleChecklistItem(itemId);
      setItems(updated);
    } catch (err) {
      setError(err.message || 'Failed to update item');
    }
  }, []);

  const addItem = useCallback(async (label) => {
    setError(null);
    try {
      const updated = await addChecklistItem(label);
      setItems(updated);
    } catch (err) {
      setError(err.message || 'Failed to add item');
      throw err;
    }
  }, []);

  const deleteItem = useCallback(async (itemId) => {
    setError(null);
    try {
      const updated = await removeChecklistItem(itemId);
      setItems(updated);
    } catch (err) {
      setError(err.message || 'Failed to remove item');
    }
  }, []);

  return { items, loading, error, reload: load, toggleItem, addItem, deleteItem };
}
