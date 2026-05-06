import React from 'react';
import { Card, CardContent, CardHeader, Skeleton, Box } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useSelector } from 'react-redux';

const COLORS = ['#e65100','#ef6c00','#f57c00','#fb8c00','#ffa726','#ffb74d','#ffcc02','#ffd54f','#ffe082','#ffecb3'];

const CustomTick = ({ x, y, payload }) => {
  const label = payload.value.length > 20 ? payload.value.slice(0, 18) + '…' : payload.value;
  return (
    <text x={x} y={y + 8} textAnchor="end" fontSize={10} fill="#555" transform={`rotate(-30, ${x}, ${y})`}>
      {label}
    </text>
  );
};

export default function TopReviewedChart() {
  const { topReviewed, loading } = useSelector((s) => s.analytics);

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title="Top Reviewed Products" titleTypographyProps={{ variant: 'h6' }} />
      <CardContent sx={{ pt: 0 }}>
        {loading && !topReviewed.length ? (
          <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
        ) : (
          <Box sx={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={topReviewed}
                margin={{ bottom: 60, left: 0, right: 10, top: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="product_name" tick={<CustomTick />} interval={0} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v)} />
                <Tooltip
                  formatter={(v) => [v.toLocaleString(), 'Reviews']}
                  labelFormatter={(l) => (l.length > 40 ? l.slice(0, 40) + '…' : l)}
                  contentStyle={{ borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="rating_count" radius={[4, 4, 0, 0]}>
                  {topReviewed.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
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
