import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchSummary,
  fetchProductsPerCategory,
  fetchTopReviewed,
  fetchDiscountDistribution,
  fetchCategoryAvgRating,
} from '../../services/api';

export const loadSummary = createAsyncThunk('analytics/summary', async (_, { rejectWithValue }) => {
  try { return (await fetchSummary()).data.data; } catch (e) { return rejectWithValue(e.message); }
});

export const loadProductsPerCategory = createAsyncThunk('analytics/perCategory', async (_, { rejectWithValue }) => {
  try { return (await fetchProductsPerCategory()).data.data; } catch (e) { return rejectWithValue(e.message); }
});

export const loadTopReviewed = createAsyncThunk('analytics/topReviewed', async (limit, { rejectWithValue }) => {
  try { return (await fetchTopReviewed(limit)).data.data; } catch (e) { return rejectWithValue(e.message); }
});

export const loadDiscountDistribution = createAsyncThunk('analytics/discount', async (_, { rejectWithValue }) => {
  try { return (await fetchDiscountDistribution()).data.data; } catch (e) { return rejectWithValue(e.message); }
});

export const loadCategoryAvgRating = createAsyncThunk('analytics/categoryRating', async (_, { rejectWithValue }) => {
  try { return (await fetchCategoryAvgRating()).data.data; } catch (e) { return rejectWithValue(e.message); }
});

export const loadAllAnalytics = () => (dispatch) => {
  dispatch(loadSummary());
  dispatch(loadProductsPerCategory());
  dispatch(loadTopReviewed(10));
  dispatch(loadDiscountDistribution());
  dispatch(loadCategoryAvgRating());
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState: {
    summary: null,
    productsPerCategory: [],
    topReviewed: [],
    discountDistribution: [],
    categoryAvgRating: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(loadSummary.pending, pending)
      .addCase(loadSummary.rejected, rejected)
      .addCase(loadSummary.fulfilled, (state, a) => { state.loading = false; state.summary = a.payload; })
      .addCase(loadProductsPerCategory.fulfilled, (state, a) => { state.productsPerCategory = a.payload; })
      .addCase(loadTopReviewed.fulfilled, (state, a) => { state.topReviewed = a.payload; })
      .addCase(loadDiscountDistribution.fulfilled, (state, a) => { state.discountDistribution = a.payload; })
      .addCase(loadCategoryAvgRating.fulfilled, (state, a) => { state.categoryAvgRating = a.payload; });
  },
});

export default analyticsSlice.reducer;
