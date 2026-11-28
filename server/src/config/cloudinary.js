import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Upload an image buffer to Cloudinary using upload_stream
 * @param {Buffer} buffer - File buffer from multer memoryStorage
 * @param {string} folder - Folder name in Cloudinary (e.g. 'hiking_isc/screenshots')
 * @returns {Promise<{ secure_url: string, public_id: string }>}
 */
export function uploadBufferToCloudinary(buffer, folder = 'hiking_isc/screenshots') {
  return new Promise((resolve, reject) => {
    // If Cloudinary credentials are not configured (e.g. offline dev test), return mock payload
    if (!process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === 'your_cloud_name') {
      console.warn('[Cloudinary] Missing credentials. Storing mock image URL.');
      return resolve({
        secure_url: `https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop`,
        public_id: `mock-${Date.now()}`,
      });
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        format: 'webp',
        transformation: [{ quality: 'auto:good' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

/**
 * Remove an image from Cloudinary by public_id
 */
export async function deleteFromCloudinary(publicId) {
  if (!publicId || publicId.startsWith('mock-')) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('[Cloudinary Delete Error]:', err.message);
  }
}

export default cloudinary;
