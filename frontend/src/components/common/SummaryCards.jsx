import React from 'react';
import { Grid, Card, CardContent, Typography, Box, Skeleton } from '@mui/material';
import InventoryIcon from '@mui/icons-material/Inventory';
import StarIcon from '@mui/icons-material/Star';
import RateReviewIcon from '@mui/icons-material/RateReview';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import CategoryIcon from '@mui/icons-material/Category';
import { useSelector } from 'react-redux';

const KPICard = ({ icon, label, value, color, loading }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${color}20`, color }}>
          {icon}
        </Box>
        <Box>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          {loading ? (
            <Skeleton width={80} height={32} />
          ) : (
            <Typography variant="h5" fontWeight={700}>{value ?? '—'}</Typography>
          )}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

export default function SummaryCards() {
  const { summary, loading } = useSelector((s) => s.analytics);

  const cards = [
    { icon: <InventoryIcon />, label: 'Total Products', value: summary?.total_products?.toLocaleString(), color: '#1a237e' },
    { icon: <CategoryIcon />, label: 'Categories', value: summary?.total_categories, color: '#ff6f00' },
    { icon: <StarIcon />, label: 'Avg Rating', value: summary?.avg_rating, color: '#f9a825' },
    { icon: <RateReviewIcon />, label: 'Total Reviews', value: Number(summary?.total_reviews)?.toLocaleString(), color: '#2e7d32' },
    { icon: <LocalOfferIcon />, label: 'Avg Discount', value: summary?.avg_discount ? `${summary.avg_discount}%` : null, color: '#c62828' },
  ];

  return (
    <Grid container spacing={2}>
      {cards.map((c) => (
        <Grid item xs={12} sm={6} md={2.4} key={c.label}>
          <KPICard {...c} loading={loading && !summary} />
        </Grid>
      ))}
    </Grid>
  );
}
