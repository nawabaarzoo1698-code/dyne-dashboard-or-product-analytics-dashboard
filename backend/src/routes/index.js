const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { importData } = require('../controllers/importController');
const { getProducts, getProduct, getCategories } = require('../controllers/productsController');
const {
  productsPerCategory,
  topReviewedProducts,
  discountDistribution,
  categoryAvgRating,
  summary,
} = require('../controllers/analyticsController');

// Import
router.post('/import', upload.single('file'), importData);

// Products
router.get('/products', getProducts);
router.get('/products/:id', getProduct);
router.get('/categories', getCategories);

// Analytics
router.get('/analytics/summary', summary);
router.get('/analytics/products-per-category', productsPerCategory);
router.get('/analytics/top-reviewed', topReviewedProducts);
router.get('/analytics/discount-distribution', discountDistribution);
router.get('/analytics/category-avg-rating', categoryAvgRating);

module.exports = router;
