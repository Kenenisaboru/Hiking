import { query } from '../config/db.js';

export async function getSettings(req, res, next) {
  try {
    const result = await query('SELECT * FROM settings LIMIT 1');
    if (result.rows.length === 0) {
      return res.json({
        success: true,
        data: {
          amountPerStudent: 1500,
          currency: 'ETB',
          deadlineDate: '01/04/2019 E.C. (Tahsas 1, 2019) — 10 Dec 2026',
          destination: 'Harar',
          eventDate: '03/04/2019 E.C. (Tahsas 3, 2019) — 12 Dec 2026',
          accounts: [],
        },
      });
    }

    const s = result.rows[0];
    res.json({
      success: true,
      data: {
        id: s.id,
        amountPerStudent: Number(s.amount_per_student),
        currency: s.currency,
        deadlineDate: s.deadline_date,
        destination: s.destination,
        eventDate: s.event_date,
        accounts: s.accounts,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const { amountPerStudent, currency, deadlineDate, destination, eventDate, accounts } = req.body;

    const result = await query(
      `UPDATE settings
       SET
         amount_per_student = COALESCE($1, amount_per_student),
         currency = COALESCE($2, currency),
         deadline_date = COALESCE($3, deadline_date),
         destination = COALESCE($4, destination),
         event_date = COALESCE($5, event_date),
         accounts = COALESCE($6::jsonb, accounts),
         updated_at = NOW()
       RETURNING *`,
      [
        amountPerStudent,
        currency,
        deadlineDate,
        destination,
        eventDate,
        accounts ? JSON.stringify(accounts) : null,
      ]
    );

    res.json({
      success: true,
      message: 'Settings updated successfully.',
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}
