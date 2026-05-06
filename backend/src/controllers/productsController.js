const { pool } = require('../db');

exports.getProducts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const offset = (page - 1) * limit;
    const search = req.query.search?.trim() || '';
    const category = req.query.category?.trim() || '';
    const minRating = parseFloat(req.query.minRating) || 0;
    const maxRating = parseFloat(req.query.maxRating) || 5;
    const sortBy = req.query.sortBy || 'id';
    const sortOrder = req.query.sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    const allowedSort = ['id', 'product_name', 'rating', 'rating_count', 'discounted_price', 'discount_percentage'];
    const safeSort = allowedSort.includes(sortBy) ? sortBy : 'id';

    const conditions = [];
    const params = [];
    let i = 1;

    if (search) {
      conditions.push(`(product_name ILIKE $${i} OR product_id ILIKE $${i})`);
      params.push(`%${search}%`);
      i++;
    }
    if (category) {
      conditions.push(`category ILIKE $${i}`);
      params.push(`%${category}%`);
      i++;
    }
    conditions.push(`rating >= $${i} AND rating <= $${i + 1}`);
    params.push(minRating, maxRating);
    i += 2;

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [dataRes, countRes] = await Promise.all([
      pool.query(
        `SELECT id, product_id, product_name, category, discounted_price, actual_price,
                discount_percentage, rating, rating_count, review_title
         FROM products ${where}
         ORDER BY ${safeSort} ${sortOrder}
         LIMIT $${i} OFFSET $${i + 1}`,
        [...params, limit, offset]
      ),
      pool.query(`SELECT COUNT(*) FROM products ${where}`, params),
    ]);

    const total = parseInt(countRes.rows[0].count);
    res.json({
      success: true,
      data: dataRes.rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (!result.rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT SPLIT_PART(category, '|', 1) AS top_category, category
       FROM products WHERE category IS NOT NULL ORDER BY top_category`
    );
    // Extract unique top-level categories
    const topCategories = [...new Set(result.rows.map(r => r.top_category))].filter(Boolean);
    res.json({ success: true, data: topCategories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
