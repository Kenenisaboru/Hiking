export function errorHandler(err, req, res, next) {
  console.error('[API Error]:', err);

  // PostgreSQL unique violation error code: 23505
  if (err.code === '23505') {
    // Detail typically looks like: "Key (reference_number)=(TB-1234) already exists."
    const match = err.detail?.match(/Key \((.*?)\)=\((.*?)\)/);
    const field = match ? match[1] : 'reference';
    const value = match ? match[2] : '';

    return res.status(409).json({
      success: false,
      message: `A payment with this transaction reference (${value}) has already been submitted.`,
      field,
    });
  }

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      success: false,
      message: 'Screenshot file exceeds the 1 MB size limit. Please compress it before uploading.',
    });
  }

  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error occurred.',
  });
}
