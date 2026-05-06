import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import {
  Box, Typography, Button, Grid, AppBar, Toolbar, Container, Divider,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import BarChartIcon from '@mui/icons-material/BarChart';
import { loadAllAnalytics } from '../store/slices/analyticsSlice';
import { loadProducts, loadCategories } from '../store/slices/productsSlice';
import SummaryCards from '../components/common/SummaryCards';
import ProductsTable from '../components/common/ProductsTable';
import ProductsPerCategoryChart from '../components/charts/ProductsPerCategoryChart';
import TopReviewedChart from '../components/charts/TopReviewedChart';
import DiscountHistogram from '../components/charts/DiscountHistogram';
import CategoryAvgRatingChart from '../components/charts/CategoryAvgRatingChart';
import FileUpload from '../components/upload/FileUpload';

export default function Dashboard() {
  const dispatch = useDispatch();
  const [uploadOpen, setUploadOpen] = useState(false);

  useEffect(() => {
    dispatch(loadAllAnalytics());
    dispatch(loadProducts({ page: 1, limit: 10 }));
    dispatch(loadCategories());
  }, [dispatch]);

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'primary.main' }}>
        <Toolbar>
          <BarChartIcon sx={{ mr: 1.5 }} />
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
            Product Analytics Dashboard
          </Typography>
          <Typography variant="body2" sx={{ mr: 2, opacity: 0.8 }}>
            Dyne Infotech
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<CloudUploadIcon />}
            onClick={() => setUploadOpen(true)}
            sx={{ bgcolor: 'secondary.main', '&:hover': { bgcolor: 'secondary.dark' } }}
          >
            Import Data
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* KPI Cards */}
        <SummaryCards />

        {/* Charts */}
        <Typography variant="h6" sx={{ mt: 4, mb: 2 }} fontWeight={700}>
          Analytics
        </Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <ProductsPerCategoryChart />
          </Grid>
          <Grid item xs={12} md={6}>
            <TopReviewedChart />
          </Grid>
          <Grid item xs={12} md={6}>
            <DiscountHistogram />
          </Grid>
          <Grid item xs={12} md={6}>
            <CategoryAvgRatingChart />
          </Grid>
        </Grid>

        <Divider sx={{ my: 4 }} />

        {/* Products Table */}
        <Typography variant="h6" sx={{ mb: 2 }} fontWeight={700}>
          Product Catalogue
        </Typography>
        <ProductsTable />
      </Container>

      {uploadOpen && <FileUpload onClose={() => setUploadOpen(false)} />}
    </Box>
  );
}
