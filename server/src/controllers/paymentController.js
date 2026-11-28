import { z } from 'zod';
import { query } from '../config/db.js';
import { uploadBufferToCloudinary } from '../config/cloudinary.js';
import { verifyImageSignature } from '../middleware/upload.js';
import { sendTelegramNotification } from '../utils/telegram.js';

export const paymentSchema = z.object({
  fullName: z.string().min(2).max(120),
  phone: z.string().min(9).max(30),
  amount: z.coerce.number().min(1),
  method: z.string().min(2),
  reference: z.string().min(3).max(60),
});

export const reviewSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  organizerNote: z.string().max(500).optional(),
});

// Helper to format snake_case payment row to the exact camelCase shape expected by frontend
function formatPaymentRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    amount: Number(row.amount),
    method: row.method,
    reference: row.reference_number,
    status: row.status,
    organizerNote: row.organizer_note || '',
    screenshotUrl: row.screenshot_url || null,
    hasScreenshot: Boolean(row.screenshot_url),
    reviewedBy: row.reviewer_name || null,
    reviewedAt: row.reviewed_at ? row.reviewed_at.toISOString() : null,
    submittedAt: row.created_at ? row.created_at.toISOString() : null,
  };
}

// Student: Submit a new payment with Cloudinary screenshot
export async function submitPayment(req, res, next) {
  try {
    const { fullName, phone, amount, method, reference } = req.body;
    const deviceId = req.deviceId;
    const cleanRef = reference.trim().toUpperCase();

    // Check duplicate reference in advance
    const existing = await query('SELECT id FROM payments WHERE reference_number = $1', [cleanRef]);
    if (existing.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: `A payment with transaction reference "${cleanRef}" has already been submitted.`,
      });
    }

    let screenshotUrl = null;
    let screenshotPublicId = null;

    if (req.file) {
      if (!verifyImageSignature(req.file.buffer)) {
        return res.status(400).json({
          success: false,
          message: 'Uploaded file signature does not match a valid JPEG, PNG, or WebP image.',
        });
      }

      const uploadResult = await uploadBufferToCloudinary(req.file.buffer, 'hiking_isc/screenshots');
      screenshotUrl = uploadResult.secure_url;
      screenshotPublicId = uploadResult.public_id;
    }

    const insertResult = await query(
      `INSERT INTO payments (
         full_name, phone, amount, method, reference_number, device_id,
         screenshot_url, screenshot_public_id, status
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
       RETURNING *`,
      [fullName, phone, amount, method, cleanRef, deviceId, screenshotUrl, screenshotPublicId]
    );

    const payment = formatPaymentRow(insertResult.rows[0]);

    // Send Telegram alert in background (non-blocking)
    sendTelegramNotification({
      fullName,
      phone,
      amount,
      method,
      reference: cleanRef,
    });

    res.status(201).json({
      success: true,
      message: 'Payment confirmation submitted successfully. It will be reviewed by the committee.',
      data: payment,
    });
  } catch (err) {
    next(err);
  }
}

// Student: View own submitted payments (filtered by deviceId or phone)
export async function getMyPayments(req, res, next) {
  try {
    const deviceId = req.deviceId;
    const phone = req.query.phone ? String(req.query.phone).trim() : null;

    let sql = 'SELECT * FROM payments WHERE device_id = $1';
    const params = [deviceId];

    if (phone) {
      sql += ' OR phone = $2';
      params.push(phone);
    }
    sql += ' ORDER BY created_at DESC';

    const result = await query(sql, params);
    const formatted = result.rows.map(formatPaymentRow);

    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
}

// Admin: List payments with status filter and search
export async function listPayments(req, res, next) {
  try {
    const { status, search } = req.query;
    const conditions = [];
    const params = [];

    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      params.push(status);
      conditions.push(`p.status = $${params.length}`);
    }

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      const idx = params.length;
      conditions.push(`(p.full_name ILIKE $${idx} OR p.phone ILIKE $${idx} OR p.reference_number ILIKE $${idx})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const sql = `
      SELECT p.*, a.name AS reviewer_name
      FROM payments p
      LEFT JOIN admins a ON p.reviewed_by = a.id
      ${whereClause}
      ORDER BY p.created_at DESC
    `;

    const result = await query(sql, params);
    const formatted = result.rows.map(formatPaymentRow);

    res.json({ success: true, data: formatted });
  } catch (err) {
    next(err);
  }
}

// Admin: Review payment (Approve / Reject with note)
export async function reviewPayment(req, res, next) {
  try {
    const { id } = req.params;
    const { status, organizerNote = '' } = req.body;
    const adminId = req.admin.id;

    const result = await query(
      `UPDATE payments
       SET status = $1, organizer_note = $2, reviewed_by = $3, reviewed_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [status, organizerNote.trim(), adminId, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Payment record not found.' });
    }

    const updated = formatPaymentRow(result.rows[0]);

    res.json({
      success: true,
      message: `Payment marked as ${status}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

// Admin: Financial summary and unpaid list in SQL
export async function getPaymentSummary(req, res, next) {
  try {
    // 1. Settings
    const settingsRes = await query('SELECT amount_per_student FROM settings LIMIT 1');
    const amountPerStudent = Number(settingsRes.rows[0]?.amount_per_student) || 1500;

    // 2. Payments aggregation
    const payAgg = await query(`
      SELECT
        COALESCE(SUM(CASE WHEN status = 'approved' THEN amount ELSE 0 END), 0) AS total_collected,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) AS approved_count,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_count,
        COUNT(CASE WHEN status = 'rejected' THEN 1 END) AS rejected_count
      FROM payments
    `);

    // 3. RSVPs headcount
    const rsvpAgg = await query(`
      SELECT
        COUNT(*) AS total_going_rsvps,
        COALESCE(SUM(guests), 0) AS total_guests
      FROM rsvps
      WHERE status = 'going'
    `);

    const totalExpectedHeadcount =
      Number(rsvpAgg.rows[0]?.total_going_rsvps || 0) + Number(rsvpAgg.rows[0]?.total_guests || 0);
    const totalExpectedAmount = totalExpectedHeadcount * amountPerStudent;

    // 4. Unpaid students list (Going RSVPs with no approved payment by name)
    const unpaidRes = await query(`
      SELECT r.id, r.name, r.guests, ((1 + r.guests) * $1) AS expected_due
      FROM rsvps r
      WHERE r.status = 'going'
        AND NOT EXISTS (
          SELECT 1 FROM payments p
          WHERE p.status = 'approved'
            AND (
              LOWER(p.full_name) LIKE '%' || LOWER(r.name) || '%'
              OR LOWER(r.name) LIKE '%' || LOWER(p.full_name) || '%'
            )
        )
      ORDER BY r.name ASC
    `, [amountPerStudent]);

    const unpaidClassmates = unpaidRes.rows.map((row) => ({
      id: row.id,
      name: row.name,
      guests: Number(row.guests),
      expectedDue: Number(row.expected_due),
    }));

    res.json({
      success: true,
      data: {
        totalCollected: Number(payAgg.rows[0]?.total_collected || 0),
        totalExpectedAmount,
        totalExpectedHeadcount,
        approvedCount: Number(payAgg.rows[0]?.approved_count || 0),
        pendingCount: Number(payAgg.rows[0]?.pending_count || 0),
        rejectedCount: Number(payAgg.rows[0]?.rejected_count || 0),
        unpaidClassmates,
      },
    });
  } catch (err) {
    next(err);
  }
}

// Protected: View screenshot (Redirect to Cloudinary secure URL)
export async function getPaymentScreenshot(req, res, next) {
  try {
    const { id } = req.params;
    const result = await query('SELECT screenshot_url FROM payments WHERE id = $1', [id]);

    if (result.rows.length === 0 || !result.rows[0].screenshot_url) {
      return res.status(404).json({ success: false, message: 'Screenshot not found.' });
    }

    // Redirect to secure Cloudinary asset
    res.redirect(302, result.rows[0].screenshot_url);
  } catch (err) {
    next(err);
  }
}

// Admin: Export payments to CSV using SQL
export async function exportPaymentsCsv(req, res, next) {
  try {
    const result = await query('SELECT * FROM payments ORDER BY created_at DESC');

    const header = ['ID,Full Name,Phone,Amount (ETB),Method,Reference,Status,Submitted At,Reviewed At,Organizer Note'];
    const rows = result.rows.map((p) => {
      const escape = (str) => `"${String(str || '').replace(/"/g, '""')}"`;
      return [
        p.id,
        escape(p.full_name),
        escape(p.phone),
        Number(p.amount),
        escape(p.method),
        escape(p.reference_number),
        p.status,
        p.created_at ? p.created_at.toISOString() : '',
        p.reviewed_at ? p.reviewed_at.toISOString() : '',
        escape(p.organizer_note),
      ].join(',');
    });

    const csv = [header, ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="payments-export.csv"');
    res.send(csv);
  } catch (err) {
    next(err);
  }
}
