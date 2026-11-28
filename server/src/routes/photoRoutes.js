import { Router } from 'express';
import { getPhotos, uploadPhoto, getPhotoFile, deletePhoto } from '../controllers/photoController.js';
import { requireAdmin } from '../middleware/auth.js';
import { photoUpload } from '../middleware/upload.js';

const router = Router();

router.get('/', getPhotos);
router.post('/', photoUpload, uploadPhoto);
router.get('/:id/file', getPhotoFile);
router.delete('/:id', requireAdmin, deletePhoto);

export default router;
