import { z } from 'zod';
import { query } from '../config/db.js';

export const rsvpSchema = z.object({
  name: z.string().min(2).max(120),
  status: z.enum(['going', 'maybe', 'cant']),
  guests: z.coerce.number().min(0).max(10).default(0),
  note: z.string().max(500).optional().default(''),
});

export async function getRsvps(req, res, next) {
  try {
    const result = await query('SELECT id, name, status, guests, note, created_at FROM rsvps ORDER BY created_at DESC');
    const formatted = result.rows.map((r) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      guests: Number(r.guests),
      note: r.note || '',
      createdAt: r.created_at ? r.created_at.toISOString() : null,
    }));
    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
}

export async function submitRsvp(req, res, next) {
  try {
    const { name, status, guests, note } = req.body;
    const deviceId = req.deviceId;

    // Upsert by device_id: update existing or insert new
    const result = await query(
      `INSERT INTO rsvps (name, status, guests, note, device_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (device_id)
       DO UPDATE SET
         name = EXCLUDED.name,
         status = EXCLUDED.status,
         guests = EXCLUDED.guests,
         note = EXCLUDED.note,
         updated_at = NOW()
       RETURNING id, name, status, guests, note, created_at`,
      [name.trim(), status, guests || 0, (note || '').trim(), deviceId]
    );

    const rsvp = result.rows[0];

    res.status(200).json({
      success: true,
      message: 'RSVP saved successfully',
      data: {
        id: rsvp.id,
        name: rsvp.name,
        status: rsvp.status,
        guests: Number(rsvp.guests),
        note: rsvp.note,
        createdAt: rsvp.created_at ? rsvp.created_at.toISOString() : null,
      },
    });
  } catch (err) {
    next(err);
  }
}
