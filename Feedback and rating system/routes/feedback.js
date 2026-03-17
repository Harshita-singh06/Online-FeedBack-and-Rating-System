const express = require('express');
const db      = require('../config/db');
const auth    = require('../middleware/auth');
const router  = express.Router();

// GET /api/feedback — public, view all reviews
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT f.*, u.name AS user_name 
       FROM feedback f
       JOIN users u ON u.id = f.user_id
       ORDER BY f.created_at DESC 
       LIMIT 50`
    );
    res.json(rows);
  } catch (err) {
    console.error('Feedback GET error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/feedback — requires login
router.post('/', auth, async (req, res) => {
  try {
    console.log('Feedback POST from user:', req.user.id);
    console.log('Body:', req.body);

    const {
      rating_coffee,
      rating_food,
      rating_service,
      rating_ambiance,
      rating_value,
      nps_score,
      visit_type,
      wait_time,
      cleanliness,
      items_ordered,
      overall_exp,
      will_return,
      comment,
      discovered_via
    } = req.body;

    // At least one rating required
    const ratings = [rating_coffee, rating_food, rating_service, rating_ambiance, rating_value];
    if (!ratings.some(r => r && r >= 1)) {
      return res.status(400).json({ error: 'Please provide at least one star rating' });
    }

    const [result] = await db.query(
      `INSERT INTO feedback 
        (user_id, rating_coffee, rating_food, rating_service,
         rating_ambiance, rating_value, nps_score, visit_type,
         wait_time, cleanliness, items_ordered, overall_exp,
         will_return, comment, discovered_via)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        rating_coffee   || null,
        rating_food     || null,
        rating_service  || null,
        rating_ambiance || null,
        rating_value    || null,
        nps_score       || null,
        visit_type      || null,
        wait_time       || null,
        cleanliness     || null,
        items_ordered   || null,
        overall_exp     || null,
        will_return     || null,
        comment         || null,
        discovered_via  || null
      ]
    );

    console.log('Feedback saved with ID:', result.insertId);
    res.status(201).json({ message: 'Review submitted!', id: result.insertId });

  } catch (err) {
    console.error('Feedback POST error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/feedback/stats — average ratings
router.get('/stats', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
         ROUND(AVG(rating_coffee),   1) AS avg_coffee,
         ROUND(AVG(rating_food),     1) AS avg_food,
         ROUND(AVG(rating_service),  1) AS avg_service,
         ROUND(AVG(rating_ambiance), 1) AS avg_ambiance,
         ROUND(AVG(rating_value),    1) AS avg_value,
         ROUND(AVG(nps_score),       1) AS avg_nps,
         COUNT(*)                       AS total_reviews
       FROM feedback`
    );
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;