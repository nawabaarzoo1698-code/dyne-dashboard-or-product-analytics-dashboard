import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { importFile } from '../../services/api';

export const uploadFile = createAsyncThunk(
  'import/upload',
  async ({ file, onProgress }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await importFile(formData, onProgress);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const importSlice = createSlice({
  name: 'import',
  initialState: {
    loading: false,
    progress: 0,
    result: null,
    error: null,
  },
  reducers: {
    setProgress(state, action) { state.progress = action.payload; },
    resetImport(state) {
      state.loading = false;
      state.progress = 0;
      state.result = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadFile.pending, (state) => { state.loading = true; state.error = null; state.result = null; state.progress = 0; })
      .addCase(uploadFile.fulfilled, (state, action) => { state.loading = false; state.progress = 100; state.result = action.payload; })
      .addCase(uploadFile.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export const { setProgress, resetImport } = importSlice.actions;
export default importSlice.reducer;
