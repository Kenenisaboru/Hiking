import { useState, useEffect, useCallback } from 'react';
import { getPhotos, addPhoto, removePhoto } from '../services/api';

export function usePhotos() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPhotos();
      setPhotos(data);
    } catch (err) {
      setError(err.message || 'Failed to load photos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const uploadPhoto = useCallback(async (payload) => {
    setUploading(true);
    setError(null);
    try {
      const created = await addPhoto(payload);
      setPhotos((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      setError(err.message || 'Failed to save photo');
      throw err;
    } finally {
      setUploading(false);
    }
  }, []);

  const deletePhoto = useCallback(async (photoId) => {
    setError(null);
    try {
      const updated = await removePhoto(photoId);
      setPhotos(updated);
    } catch (err) {
      setError(err.message || 'Failed to delete photo');
    }
  }, []);

  return { photos, loading, error, uploading, reload: load, uploadPhoto, deletePhoto };
}
