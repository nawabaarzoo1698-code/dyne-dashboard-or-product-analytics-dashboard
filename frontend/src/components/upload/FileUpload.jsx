import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useDispatch, useSelector } from 'react-redux';
import {
  Box, Typography, Button, LinearProgress, Alert, Chip, Paper,
  Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { uploadFile, resetImport, setProgress } from '../../store/slices/importSlice';
import { loadAllAnalytics } from '../../store/slices/analyticsSlice';
import { loadProducts, loadCategories } from '../../store/slices/productsSlice';

export default function FileUpload({ onClose }) {
  const dispatch = useDispatch();
  const { loading, progress, result, error } = useSelector((s) => s.import);
  const [selectedFile, setSelectedFile] = useState(null);

  const onDrop = useCallback((accepted) => {
    if (accepted[0]) setSelectedFile(accepted[0]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
    disabled: loading,
  });

  const handleUpload = () => {
    if (!selectedFile) return;
    dispatch(uploadFile({
      file: selectedFile,
      onProgress: (p) => dispatch(setProgress(p)),
    })).then((action) => {
      if (!action.error) {
        dispatch(loadAllAnalytics());
        dispatch(loadProducts({ page: 1, limit: 10 }));
        dispatch(loadCategories());
      }
    });
  };

  const handleClose = () => {
    dispatch(resetImport());
    setSelectedFile(null);
    if (onClose) onClose();
  };

  return (
    <Dialog open onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Import Product Data</DialogTitle>
      <DialogContent>
        <Box sx={{ py: 1 }}>
          <Paper
            {...getRootProps()}
            elevation={0}
            sx={{
              border: '2px dashed',
              borderColor: isDragActive ? 'primary.main' : 'grey.300',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: loading ? 'not-allowed' : 'pointer',
              bgcolor: isDragActive ? 'primary.50' : 'grey.50',
              transition: 'all 0.2s',
              '&:hover': { borderColor: 'primary.main', bgcolor: 'primary.50' },
            }}
          >
            <input {...getInputProps()} />
            <CloudUploadIcon sx={{ fontSize: 48, color: isDragActive ? 'primary.main' : 'grey.400', mb: 1 }} />
            <Typography variant="body1" fontWeight={600} gutterBottom>
              {isDragActive ? 'Drop the file here' : 'Drag & drop or click to select'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Supports .xlsx, .xls, .csv (max 20MB)
            </Typography>
          </Paper>

          {selectedFile && !result && (
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip label={selectedFile.name} color="primary" variant="outlined" onDelete={() => setSelectedFile(null)} />
              <Typography variant="body2" color="text.secondary">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </Typography>
            </Box>
          )}

          {loading && (
            <Box sx={{ mt: 2 }}>
              <LinearProgress variant="determinate" value={progress} sx={{ borderRadius: 2, height: 8 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Uploading & processing... {progress}%
              </Typography>
            </Box>
          )}

          {result && (
            <Alert severity="success" icon={<CheckCircleIcon />} sx={{ mt: 2, borderRadius: 2 }}>
              <Typography fontWeight={600}>{result.message}</Typography>
              <Typography variant="body2">
                ✅ {result.imported} records imported · ⏭ {result.skipped} skipped
              </Typography>
            </Alert>
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
              {error}
            </Alert>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button onClick={handleClose} variant="outlined">
          {result ? 'Close' : 'Cancel'}
        </Button>
        {!result && (
          <Button
            onClick={handleUpload}
            variant="contained"
            disabled={!selectedFile || loading}
            startIcon={<CloudUploadIcon />}
          >
            {loading ? 'Importing…' : 'Import Data'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
