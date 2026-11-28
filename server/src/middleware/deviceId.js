import crypto from 'crypto';

export function deviceIdMiddleware(req, res, next) {
  let deviceId = req.headers['x-device-id'];
  if (!deviceId || typeof deviceId !== 'string' || deviceId.trim().length < 8) {
    // Generate fallback device ID if client omitted it
    deviceId = crypto.randomUUID();
  }
  req.deviceId = deviceId.trim();
  res.setHeader('x-device-id', req.deviceId);
  next();
}
