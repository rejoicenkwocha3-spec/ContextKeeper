'use client';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function UsageChart({ data }: { data: { day: string; add: number; search: number }[] }) {
  return (
    <div className="h-[300px] w-full" role="img" aria-label="Daily adds and retrievals for the last 30 days">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -16, right: 4, top: 8 }}>
          <CartesianGrid vertical={false} stroke="#EDEDF1" />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#747480' }} interval={4} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#747480' }} />
          <Tooltip cursor={{ fill: 'rgba(203,178,255,.25)' }} contentStyle={{ border: '1px solid #EDEDF1', borderRadius: 0, fontSize: 13 }} />
          <Legend iconType="square" wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="add" name="Adds" stackId="a" fill="#854BFF" />
          <Bar dataKey="search" name="Retrievals" stackId="a" fill="#CBB2FF" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
