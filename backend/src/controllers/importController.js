const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');
const { pool } = require('../db');

const parsePrice = (val) => {
  if (!val) return null;
  const cleaned = String(val).replace(/[₹,\s]/g, '').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
};

const parsePercent = (val) => {
  if (!val) return null;
  const cleaned = String(val).replace(/[%,\s]/g, '').trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
};

const parseRating = (val) => {
  if (!val) return null;
  const num = parseFloat(String(val).trim());
  return isNaN(num) ? null : num;
};

const parseRatingCount = (val) => {
  if (!val) return null;
  const cleaned = String(val).replace(/[,\s]/g, '').trim();
  const num = parseInt(cleaned, 10);
  return isNaN(num) ? null : num;
};

exports.importData = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const filePath = req.file.path;
  try {
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rawData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    if (rawData.length < 2) {
      return res.status(400).json({ success: false, message: 'File has no data rows' });
    }

    // First row is actual header (row index 0 is the "amazon" label row, row 1 is real headers)
    // Based on dataset: row 0 = ['amazon', ...unnamed], row 1 = actual column names
    let headerRow = 0;
    // Detect if first row has "amazon" as first cell (the dataset quirk)
    if (String(rawData[0][0]).toLowerCase() === 'amazon' || String(rawData[0][0]).toLowerCase() === 'product_id') {
      // Check next row for actual headers or data
      const possibleHeader = rawData[1];
      if (possibleHeader && String(possibleHeader[0]).toLowerCase() === 'product_id') {
        headerRow = 1;
      }
    }
    
    // If first row is named 'amazon' and second row is 'product_id', treat row 1 as header
    // Otherwise check if row 0 is 'product_id'
    const actualHeader = String(rawData[0][0]);
    let dataStartRow;
    let headers;

    if (actualHeader.toLowerCase() === 'product_id') {
      headers = rawData[0].map(h => String(h).trim().toLowerCase().replace(/\s+/g, '_'));
      dataStartRow = 1;
    } else {
      // The excel has 'amazon' in first row, real headers in row index 1 (product_id row)
      headers = rawData[1].map(h => String(h).trim().toLowerCase().replace(/\s+/g, '_'));
      dataStartRow = 2;
    }

    const rows = rawData.slice(dataStartRow).filter(r => r && r[0]);
    
    let imported = 0;
    let skipped = 0;
    const errors = [];

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      for (const row of rows) {
        const obj = {};
        headers.forEach((h, i) => { obj[h] = row[i]; });

        const productId = String(obj['product_id'] || '').trim();
        if (!productId) { skipped++; continue; }

        try {
          await client.query(
            `INSERT INTO products (product_id, product_name, category, discounted_price, actual_price,
              discount_percentage, rating, rating_count, about_product, user_name, review_title, review_content)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
             ON CONFLICT (product_id) DO UPDATE SET
               product_name = EXCLUDED.product_name,
               category = EXCLUDED.category,
               discounted_price = EXCLUDED.discounted_price,
               actual_price = EXCLUDED.actual_price,
               discount_percentage = EXCLUDED.discount_percentage,
               rating = EXCLUDED.rating,
               rating_count = EXCLUDED.rating_count,
               about_product = EXCLUDED.about_product,
               user_name = EXCLUDED.user_name,
               review_title = EXCLUDED.review_title,
               review_content = EXCLUDED.review_content`,
            [
              productId,
              String(obj['product_name'] || '').trim() || null,
              String(obj['category'] || '').trim() || null,
              parsePrice(obj['discounted_price']),
              parsePrice(obj['actual_price']),
              parsePercent(obj['discount_percentage']),
              parseRating(obj['rating']),
              parseRatingCount(obj['rating_count']),
              String(obj['about_product'] || '').trim() || null,
              String(obj['user_name'] || '').trim() || null,
              String(obj['review_title'] || '').trim() || null,
              String(obj['review_content'] || '').trim() || null,
            ]
          );
          imported++;
        } catch (err) {
          errors.push({ product_id: productId, error: err.message });
          skipped++;
        }
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    fs.unlinkSync(filePath);
    return res.json({
      success: true,
      message: `Import complete: ${imported} inserted/updated, ${skipped} skipped`,
      imported,
      skipped,
      errors: errors.slice(0, 10),
    });
  } catch (err) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    console.error('Import error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};
