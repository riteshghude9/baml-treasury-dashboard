import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

const data = [
  { name: 'Base EBITDA', value: 11.6, type: 'base' },
  { name: 'Iron Ore Shock', value: -3.46, type: 'loss' },
  { name: 'INR Stress', value: -3.7, type: 'loss' },
  { name: 'Freight Shock', value: -0.7, type: 'loss' },
  { name: 'Hedge Recovery', value: 6.9, type: 'gain' },
  { name: 'Defended Margin', value: 8.1, type: 'final' }
];

export const WaterfallChart: React.FC = () => {
  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#3D3D4A" />
          <XAxis 
            dataKey="name" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#9E9E9E', fontSize: 10 }}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#9E9E9E', fontSize: 10 }}
            unit="%"
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#2E2E38', borderColor: '#FFE600', color: '#fff', fontSize: '12px' }}
            cursor={{ fill: 'rgba(255, 230, 0, 0.05)' }}
          />
          <Bar dataKey="value" radius={[2, 2, 0, 0]}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={
                  entry.type === 'base' ? '#FFE600' :
                  entry.type === 'loss' ? '#B9251C' :
                  entry.type === 'gain' ? '#168736' : '#F5F5F5'
                } 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
