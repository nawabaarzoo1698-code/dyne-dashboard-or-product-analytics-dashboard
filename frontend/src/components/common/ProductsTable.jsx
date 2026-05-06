import React, { useEffect, useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Card, CardContent, CardHeader, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TablePagination, TextField,
  Box, Chip, Select, MenuItem, FormControl, InputLabel,
  InputAdornment, IconButton, Tooltip, Typography, Skeleton,
  Dialog, DialogTitle, DialogContent, DialogContentText, Rating,
  Slider, Button, Stack,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import FilterListIcon from '@mui/icons-material/FilterList';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { loadProducts, loadCategories, setFilters, resetFilters } from '../../store/slices/productsSlice';
import { fetchProduct } from '../../services/api';

const StarRating = ({ value }) => {
  const num = parseFloat(value);
  const color = num >= 4 ? 'success' : num >= 3 ? 'warning' : 'error';
  return (
    <Chip
      size="small"
      label={num || '—'}
      color={isNaN(num) ? 'default' : color}
      sx={{ fontWeight: 700, minWidth: 44 }}
    />
  );
};

const truncate = (str, n = 40) => str && str.length > n ? str.slice(0, n) + '…' : str;

export default function ProductsTable() {
  const dispatch = useDispatch();
  const { items, pagination, filters, categories, loading } = useSelector((s) => s.products);
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [ratingRange, setRatingRange] = useState([0, 5]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    dispatch(loadCategories());
  }, [dispatch]);

  const doLoad = useCallback(
    (override = {}) => {
      dispatch(loadProducts({ ...filters, ...override }));
    },
    [dispatch, filters]
  );

  useEffect(() => { doLoad(); }, []); // eslint-disable-line

  const handleSearchChange = (e) => {
    const search = e.target.value;
    dispatch(setFilters({ search, page: 1 }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    doLoad({ page: 1 });
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    dispatch(setFilters({ category, page: 1 }));
    doLoad({ category, page: 1 });
  };

  const handleApplyRating = () => {
    dispatch(setFilters({ minRating: ratingRange[0], maxRating: ratingRange[1], page: 1 }));
    doLoad({ minRating: ratingRange[0], maxRating: ratingRange[1], page: 1 });
  };

  const handlePageChange = (_, newPage) => {
    dispatch(setFilters({ page: newPage + 1 }));
    doLoad({ page: newPage + 1 });
  };

  const handleRowsPerPage = (e) => {
    const limit = parseInt(e.target.value);
    dispatch(setFilters({ limit, page: 1 }));
    doLoad({ limit, page: 1 });
  };

  const handleReset = () => {
    dispatch(resetFilters());
    setRatingRange([0, 5]);
    doLoad({ page: 1, limit: 10, search: '', category: '', minRating: 0, maxRating: 5 });
  };

  const openDetail = async (id) => {
    setDetailLoading(true);
    try {
      const res = await fetchProduct(id);
      setDetailProduct(res.data.data);
    } catch (_) {}
    setDetailLoading(false);
  };

  return (
    <>
      <Card>
        <CardHeader
          title="Products"
          titleTypographyProps={{ variant: 'h6' }}
          action={
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Tooltip title="Toggle filters">
                <IconButton onClick={() => setShowFilters(!showFilters)}>
                  <FilterListIcon color={showFilters ? 'primary' : 'inherit'} />
                </IconButton>
              </Tooltip>
            </Box>
          }
        />
        <CardContent sx={{ pt: 0 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2} alignItems="flex-start">
            <Box component="form" onSubmit={handleSearchSubmit} sx={{ flex: 1 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search product name or ID…"
                value={filters.search}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
                  endAdornment: filters.search && (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={() => { dispatch(setFilters({ search: '', page: 1 })); doLoad({ search: '', page: 1 }); }}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box>
            <FormControl size="small" sx={{ minWidth: 200 }}>
              <InputLabel>Category</InputLabel>
              <Select value={filters.category} label="Category" onChange={handleCategoryChange}>
                <MenuItem value="">All Categories</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c} value={c}>{c}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          {showFilters && (
            <Box sx={{ mb: 2, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
              <Typography variant="body2" fontWeight={600} gutterBottom>Rating Range</Typography>
              <Box sx={{ px: 1 }}>
                <Slider
                  value={ratingRange}
                  onChange={(_, v) => setRatingRange(v)}
                  min={0} max={5} step={0.1}
                  valueLabelDisplay="auto"
                  marks={[0, 1, 2, 3, 4, 5].map(v => ({ value: v, label: String(v) }))}
                />
              </Box>
              <Stack direction="row" spacing={1} mt={1}>
                <Button size="small" variant="contained" onClick={handleApplyRating}>Apply</Button>
                <Button size="small" variant="outlined" onClick={handleReset}>Reset All</Button>
              </Stack>
            </Box>
          )}

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  {['#', 'Product Name', 'Category', 'Disc. Price', 'Actual Price', 'Discount', 'Rating', 'Reviews', ''].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  Array.from({ length: filters.limit }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 9 }).map((__, j) => (
                        <TableCell key={j}><Skeleton /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : items.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                      No products found. Upload data to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  items.map((p) => (
                    <TableRow key={p.id} hover>
                      <TableCell sx={{ color: 'text.disabled', fontSize: 12 }}>{p.id}</TableCell>
                      <TableCell sx={{ maxWidth: 220 }}>
                        <Tooltip title={p.product_name}>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                            {p.product_name}
                          </Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={p.category ? p.category.split('|')[0] : '—'}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: 10, maxWidth: 120 }}
                        />
                      </TableCell>
                      <TableCell>₹{p.discounted_price?.toLocaleString() ?? '—'}</TableCell>
                      <TableCell>₹{p.actual_price?.toLocaleString() ?? '—'}</TableCell>
                      <TableCell>
                        {p.discount_percentage != null ? (
                          <Chip size="small" label={`${p.discount_percentage}%`} color="error" />
                        ) : '—'}
                      </TableCell>
                      <TableCell><StarRating value={p.rating} /></TableCell>
                      <TableCell>{p.rating_count?.toLocaleString() ?? '—'}</TableCell>
                      <TableCell>
                        <Tooltip title="View details">
                          <IconButton size="small" onClick={() => openDetail(p.id)}>
                            <InfoOutlinedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={pagination.total}
            page={Math.max(0, pagination.page - 1)}
            onPageChange={handlePageChange}
            rowsPerPage={filters.limit}
            onRowsPerPageChange={handleRowsPerPage}
            rowsPerPageOptions={[10, 25, 50, 100]}
          />
        </CardContent>
      </Card>

      {/* Product Detail Dialog */}
      <Dialog open={!!detailProduct || detailLoading} onClose={() => setDetailProduct(null)} maxWidth="md" fullWidth>
        <DialogTitle>Product Details</DialogTitle>
        <DialogContent dividers>
          {detailLoading ? (
            <Box>
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} height={32} sx={{ mb: 1 }} />)}
            </Box>
          ) : detailProduct ? (
            <Stack spacing={2}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Product ID</Typography>
                <Typography>{detailProduct.product_id}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Name</Typography>
                <Typography fontWeight={600}>{detailProduct.product_name}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Category</Typography>
                <Typography>{detailProduct.category}</Typography>
              </Box>
              <Stack direction="row" spacing={4}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Discounted Price</Typography>
                  <Typography>₹{detailProduct.discounted_price?.toLocaleString()}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Actual Price</Typography>
                  <Typography>₹{detailProduct.actual_price?.toLocaleString()}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Discount</Typography>
                  <Typography color="error.main" fontWeight={700}>{detailProduct.discount_percentage}%</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Rating</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Rating value={parseFloat(detailProduct.rating)} precision={0.1} readOnly size="small" />
                    <Typography fontWeight={700}>{detailProduct.rating}</Typography>
                  </Box>
                </Box>
              </Stack>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">About Product</Typography>
                <Typography variant="body2">{detailProduct.about_product}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Review Title</Typography>
                <Typography fontWeight={600}>{detailProduct.review_title}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Review</Typography>
                <DialogContentText variant="body2">{detailProduct.review_content}</DialogContentText>
              </Box>
            </Stack>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
