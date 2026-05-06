import React from 'react';
import { Card, CardContent, CardHeader, Skeleton, Box } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts';
import { useSelector } from 'react-redux';

const getColor = (rating) => {
  if (rating >= 4.5) return '#2e7d32';
  if (rating >= 4.0) return '#388e3c';
  if (rating >= 3.5) return '#f57f17';
  return '#c62828';
};

const CustomTick = ({ x, y, payload }) => {
  const label = payload.value.length > 16 ? payload.value.slice(0, 14) + '…' : payload.value;
  return (
    <text x={x} y={y + 10} textAnchor="end" fontSize={11} fill="#555" transform={`rotate(-35, ${x}, ${y})`}>
      {label}
    </text>
  );
};

export default function CategoryAvgRatingChart() {
  const { categoryAvgRating, loading } = useSelector((s) => s.analytics);

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title="Category-wise Average Rating" titleTypographyProps={{ variant: 'h6' }} />
      <CardContent sx={{ pt: 0 }}>
        {loading && !categoryAvgRating.length ? (
          <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
        ) : (
          <Box sx={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryAvgRating} margin={{ bottom: 60, left: 0, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="category_name" tick={<CustomTick />} interval={0} />
                <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v, n) => [v, 'Avg Rating']}
                  contentStyle={{ borderRadius: 8, fontSize: 12 }}
                />
                <ReferenceLine y={4} stroke="#388e3c" strokeDasharray="4 4" label={{ value: '4.0', position: 'right', fontSize: 10 }} />
                <Bar dataKey="avg_rating" radius={[4, 4, 0, 0]}>
                  {categoryAvgRating.map((entry, i) => (
                    <Cell key={i} fill={getColor(Number(entry.avg_rating))} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
