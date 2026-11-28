import { pool, query } from '../config/db.js';

export async function getPolls(req, res, next) {
  try {
    const pollsResult = await query('SELECT id, question, question_am FROM polls ORDER BY id ASC');
    const optionsResult = await query('SELECT id, poll_id, label, label_am, votes FROM poll_options ORDER BY id ASC');

    const deviceId = req.deviceId;
    const userVotesResult = await query('SELECT poll_id, option_id FROM votes WHERE device_id = $1', [deviceId]);

    const userVotes = {};
    userVotesResult.rows.forEach((v) => {
      userVotes[v.poll_id] = v.option_id;
    });

    const formattedPolls = pollsResult.rows.map((p) => {
      const options = optionsResult.rows
        .filter((o) => o.poll_id === p.id)
        .map((o) => ({
          id: o.id,
          label: o.label,
          labelAm: o.label_am || '',
          votes: Number(o.votes),
        }));

      return {
        id: p.id,
        question: p.question,
        questionAm: p.question_am || '',
        options,
      };
    });

    res.json({
      success: true,
      data: {
        polls: formattedPolls,
        userVotes,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function votePoll(req, res, next) {
  const client = await pool.connect();
  try {
    const { pollId, optionId } = req.body;
    const deviceId = req.deviceId;

    await client.query('BEGIN');

    // Check if user already voted
    const prevVote = await client.query(
      'SELECT option_id FROM votes WHERE poll_id = $1 AND device_id = $2',
      [pollId, deviceId]
    );

    if (prevVote.rows.length > 0) {
      const prevOptionId = prevVote.rows[0].option_id;
      if (prevOptionId === optionId) {
        await client.query('COMMIT');
        return getPolls(req, res, next);
      }
      // Decrement previous option
      await client.query(
        'UPDATE poll_options SET votes = GREATEST(0, votes - 1) WHERE id = $1 AND poll_id = $2',
        [prevOptionId, pollId]
      );
      // Increment new option
      await client.query(
        'UPDATE poll_options SET votes = votes + 1 WHERE id = $1 AND poll_id = $2',
        [optionId, pollId]
      );
      // Update vote record
      await client.query(
        'UPDATE votes SET option_id = $1, updated_at = NOW() WHERE poll_id = $2 AND device_id = $3',
        [optionId, pollId, deviceId]
      );
    } else {
      // First vote for this poll by this device
      await client.query(
        'UPDATE poll_options SET votes = votes + 1 WHERE id = $1 AND poll_id = $2',
        [optionId, pollId]
      );
      await client.query(
        'INSERT INTO votes (poll_id, device_id, option_id) VALUES ($1, $2, $3)',
        [pollId, deviceId, optionId]
      );
    }

    await client.query('COMMIT');
    return getPolls(req, res, next);
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally {
    client.release();
  }
}
