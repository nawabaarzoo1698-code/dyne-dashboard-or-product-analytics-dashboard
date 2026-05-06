const { pool } = require('../db');

// Bar Chart: Products per Category (top-level category)
exports.productsPerCategory = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT SPLIT_PART(category, '|', 1) AS category_name, COUNT(*) AS count
      FROM products
      WHERE category IS NOT NULL
      GROUP BY category_name
      ORDER BY count DESC
      LIMIT 15
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Bar Chart: Top Reviewed Products (by rating_count)
exports.topReviewedProducts = async (req, res) => {
  try {
    const limit = Math.min(20, Math.max(5, parseInt(req.query.limit) || 10));
    const result = await pool.query(`
      SELECT product_name, rating_count, rating,
             SPLIT_PART(category, '|', 1) AS category_name
      FROM products
      WHERE rating_count IS NOT NULL
      ORDER BY rating_count DESC
      LIMIT $1
    `, [limit]);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Histogram: Discount Distribution
exports.discountDistribution = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        CASE
          WHEN discount_percentage < 10 THEN '0-10%'
          WHEN discount_percentage < 20 THEN '10-20%'
          WHEN discount_percentage < 30 THEN '20-30%'
          WHEN discount_percentage < 40 THEN '30-40%'
          WHEN discount_percentage < 50 THEN '40-50%'
          WHEN discount_percentage < 60 THEN '50-60%'
          WHEN discount_percentage < 70 THEN '60-70%'
          WHEN discount_percentage < 80 THEN '70-80%'
          ELSE '80%+'
        END AS range,
        COUNT(*) AS count,
        CASE
          WHEN discount_percentage < 10 THEN 0
          WHEN discount_percentage < 20 THEN 1
          WHEN discount_percentage < 30 THEN 2
          WHEN discount_percentage < 40 THEN 3
          WHEN discount_percentage < 50 THEN 4
          WHEN discount_percentage < 60 THEN 5
          WHEN discount_percentage < 70 THEN 6
          WHEN discount_percentage < 80 THEN 7
          ELSE 8
        END AS sort_order
      FROM products
      WHERE discount_percentage IS NOT NULL
      GROUP BY range, sort_order
      ORDER BY sort_order
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Bar Chart: Category-wise Average Rating
exports.categoryAvgRating = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        SPLIT_PART(category, '|', 1) AS category_name,
        ROUND(AVG(rating)::numeric, 2) AS avg_rating,
        COUNT(*) AS product_count
      FROM products
      WHERE category IS NOT NULL AND rating IS NOT NULL
      GROUP BY category_name
      ORDER BY avg_rating DESC
      LIMIT 15
    `);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Summary stats for KPI cards
exports.summary = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) AS total_products,
        ROUND(AVG(rating)::numeric, 2) AS avg_rating,
        SUM(rating_count) AS total_reviews,
        ROUND(AVG(discount_percentage)::numeric, 1) AS avg_discount,
        COUNT(DISTINCT SPLIT_PART(category, '|', 1)) AS total_categories
      FROM products
    `);
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
