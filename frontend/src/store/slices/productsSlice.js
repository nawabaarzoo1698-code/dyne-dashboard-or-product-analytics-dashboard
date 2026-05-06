import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchProducts, fetchCategories } from '../../services/api';

export const loadProducts = createAsyncThunk('products/load', async (params, { rejectWithValue }) => {
  try {
    const res = await fetchProducts(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const loadCategories = createAsyncThunk('products/categories', async (_, { rejectWithValue }) => {
  try {
    const res = await fetchCategories();
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const initialFilters = {
  page: 1,
  limit: 10,
  search: '',
  category: '',
  minRating: 0,
  maxRating: 5,
  sortBy: 'id',
  sortOrder: 'ASC',
};

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    filters: initialFilters,
    categories: [],
    loading: false,
    error: null,
  },
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = initialFilters;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loadProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(loadProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(loadCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      });
  },
});

export const { setFilters, resetFilters } = productsSlice.actions;
export default productsSlice.reducer;
