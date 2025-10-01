
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { MovementDataPoint } from '../types';

interface MovementChartProps {
  data: MovementDataPoint[];
}

const MovementChart: React.FC<MovementChartProps> = ({ data }) => {
  if (data.length === 0) {
    return (
      <div className="flex-grow flex items-center justify-center bg-gray-900/50 rounded-lg text-gray-500">
        ビデオを分析するとここにデータが表示されます。
      </div>
    );
  }
  
  const chartData = data.map(d => ({
    ...d,
    time: (d.time / 1000).toFixed(1), // Show time in seconds
  }));

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#4A5568" />
          <XAxis 
            dataKey="time" 
            stroke="#A0AEC0" 
            tick={{ fill: '#A0AEC0' }} 
            label={{ value: '時間 (秒)', position: 'insideBottom', offset: -5, fill: '#A0AEC0' }}
          />
          <YAxis 
            stroke="#A0AEC0" 
            tick={{ fill: '#A0AEC0' }} 
            label={{ value: '動き (px)', angle: -90, position: 'insideLeft', fill: '#A0AEC0' }}
            domain={['auto', 'auto']}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #4A5568' }}
            labelStyle={{ color: '#E2E8F0' }}
            formatter={(value: number) => `${value.toFixed(2)} px`}
          />
          <Legend wrapperStyle={{ color: '#E2E8F0' }} />
          <Line type="monotone" dataKey="x" name="水平方向" stroke="#38BDF8" strokeWidth={2} dot={false} />
          <Line type="monotone" dataKey="y" name="垂直方向" stroke="#A78BFA" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MovementChart;
