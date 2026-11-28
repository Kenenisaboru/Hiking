import { query } from '../config/db.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';
import { verifyImageSignature } from '../middleware/upload.js';

export async function getPhotos(req, res, next) {
  try {
    const result = await query(
      'SELECT id, image_url, caption, created_at FROM photos ORDER BY created_at DESC LIMIT 100'
    );
    const formatted = result.rows.map((p) => ({
      id: p.id,
      url: p.image_url,
      caption: p.caption || '',
      createdAt: p.created_at ? p.created_at.toISOString() : null,
    }));
    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
}

export async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Image file is required.' });
    }

    if (!verifyImageSignature(req.file.buffer)) {
      return res.status(400).json({ success: false, message: 'Invalid image format.' });
    }

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'hiking_isc/gallery');

    const result = await query(
      `INSERT INTO photos (image_url, public_id, caption, device_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id, image_url, caption, created_at`,
      [uploadResult.secure_url, uploadResult.public_id, (req.body.caption || '').trim(), req.deviceId]
    );

    const photo = result.rows[0];

    res.status(201).json({
      success: true,
      data: {
        id: photo.id,
        url: photo.image_url,
        caption: photo.caption,
        createdAt: photo.created_at ? photo.created_at.toISOString() : null,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getPhotoFile(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query('SELECT image_url FROM photos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Photo not found.' });
    }
    res.redirect(302, result.rows[0].image_url);
  } catch (err) {
    next(err);
  }
}

export async function deletePhoto(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query('SELECT public_id FROM photos WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Photo not found.' });
    }

    await deleteFromCloudinary(result.rows[0].public_id);
    await query('DELETE FROM photos WHERE id = $1', [id]);

    res.json({ success: true, message: 'Photo removed.' });
  } catch (err) {
    next(err);
  }
}
