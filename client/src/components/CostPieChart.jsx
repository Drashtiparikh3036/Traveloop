// Donut chart — cost category breakdown

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = {
  Hotel:      '#775a19',
  Meals:      '#53624f',
  Activities: '#7c5454',
  Transport:  '#e9e1d8',
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0];
    return (
      <div className="bg-surface-container-lowest rounded-xl px-4 py-3 shadow-card text-body-sm">
        <p className="font-semibold mb-0.5" style={{ color: d.payload.fill }}>{d.name}</p>
        <p className="text-on-surface">${d.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
      </div>
    );
  }
  return null;
};

const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central"
      fontSize="12" fontWeight="600" fontFamily="Montserrat">
      {(percent * 100).toFixed(0)}%
    </text>
  );
};

export default function CostPieChart({ budget }) {
  const data = [
    { name: 'Hotel', value: budget.total_hotel },
    { name: 'Meals', value: budget.total_meals },
    { name: 'Activities', value: budget.total_activities },
    { name: 'Transport', value: budget.total_transport },
  ].filter(d => d.value > 0);

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: 240, height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={75}
              outerRadius={115}
              paddingAngle={2}
              dataKey="value"
              labelLine={false}
              label={renderLabel}
              animationBegin={0}
              animationDuration={800}
              animationEasing="ease-out"
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name]} stroke="white" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        {/* Center label */}
        <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
          <span className="text-headline-sm text-on-surface">${Math.round(total).toLocaleString()}</span>
          <span className="text-label-caps text-on-surface-variant">Total</span>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex flex-col gap-3 w-full">
        {data.map(entry => (
          <div key={entry.name} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full" style={{ background: COLORS[entry.name] }} />
              <span className="text-body-md text-on-surface">{entry.name}</span>
            </div>
            <span className="text-data-tabular text-on-surface-variant">
              {total > 0 ? ((entry.value / total) * 100).toFixed(0) : 0}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
