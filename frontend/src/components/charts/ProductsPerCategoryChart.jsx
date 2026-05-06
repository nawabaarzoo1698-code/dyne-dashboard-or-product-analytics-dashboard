import React from 'react';
import { Card, CardContent, CardHeader, Skeleton, Box } from '@mui/material';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useSelector } from 'react-redux';

const COLORS = ['#1a237e','#283593','#3949ab','#3f51b5','#5c6bc0','#7986cb','#9fa8da','#534bae','#4527a0','#6a1b9a','#7b1fa2','#8e24aa','#ad1457','#c2185b','#e91e63'];

const CustomTick = ({ x, y, payload }) => {
  const label = payload.value.length > 18 ? payload.value.slice(0, 16) + '…' : payload.value;
  return (
    <text x={x} y={y + 10} textAnchor="end" fontSize={11} fill="#555" transform={`rotate(-35, ${x}, ${y})`}>
      {label}
    </text>
  );
};

export default function ProductsPerCategoryChart() {
  const { productsPerCategory, loading } = useSelector((s) => s.analytics);

  return (
    <Card sx={{ height: '100%' }}>
      <CardHeader title="Products per Category" titleTypographyProps={{ variant: 'h6' }} />
      <CardContent sx={{ pt: 0 }}>
        {loading && !productsPerCategory.length ? (
          <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
        ) : (
          <Box sx={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productsPerCategory} margin={{ bottom: 60, left: 0, right: 10, top: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis dataKey="category_name" tick={<CustomTick />} interval={0} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v) => [v, 'Products']}
                  contentStyle={{ borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {productsPerCategory.map((_, i) => (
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
