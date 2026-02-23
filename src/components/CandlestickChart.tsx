import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
  Cell
} from 'recharts';
import { ChartDataPoint } from '../lib/destiny-engine';

// Recharts doesn't have a native Candlestick, so we use a custom shape for Bar
const CandlestickShape = (props: any) => {
  const { x, y, width, height, low, high, open, close, isUp } = props;
  const isGreen = isUp; // Green for Up, Red for Down
  const color = isGreen ? '#22c55e' : '#ef4444'; // Green-500 : Red-500

  // Calculate coordinates for the wick
  const wickTop = Math.min(y, y + height);
  const wickBottom = Math.max(y, y + height);
  const wickX = x + width / 2;

  // We need to map the high/low values to the chart's pixel coordinates.
  // Recharts passes `y` and `height` based on the dataKey provided to Bar (which is `[open, close]`).
  // We need the YAxis scale to map `high` and `low`.
  // Wait, Recharts custom shape receives `yAxis` scale if we dig into it, but it's easier to just use a ComposedChart
  // with an ErrorBar for the wick, or just draw it if we have the scale.
  // Actually, a simpler way is to use a Line chart for the High/Low, but it won't align perfectly.
  // Let's just use the `y` and `height` to estimate the scale.
  const dataRange = Math.abs(open - close);
  const pixelPerUnit = dataRange === 0 ? 0 : height / dataRange;
  
  const highPixel = wickTop - (high - Math.max(open, close)) * pixelPerUnit;
  const lowPixel = wickBottom + (Math.min(open, close) - low) * pixelPerUnit;

  return (
    <g stroke={color} fill={color}>
      {/* Wick */}
      <line x1={wickX} y1={highPixel} x2={wickX} y2={lowPixel} strokeWidth={1.5} />
      {/* Body */}
      <rect x={x} y={y} width={width} height={Math.max(height, 1)} />
    </g>
  );
};

export default function DestinyChart({ data }: { data: ChartDataPoint[] }) {
  // We need to format data for Recharts Bar: dataKey="[open, close]"
  const formattedData = data.map(d => ({
    ...d,
    body: [d.open, d.close],
    // We need these for the custom shape
    high: d.high,
    low: d.low,
    isUp: d.isUp
  }));

  const minLow = Math.min(...data.map(d => d.low));
  const maxHigh = Math.max(...data.map(d => d.high));
  const yDomain = [Math.floor(minLow * 0.9), Math.ceil(maxHigh * 1.1)];

  return (
    <div className="w-full h-[400px] bg-white relative font-sans">
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        <h3 className="text-slate-800 font-bold text-lg">
          爱情流年走势图 (100年)
        </h3>
        <div className="flex items-center gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
            <span>吉运 (涨)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
            <span>凶运 (跌)</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-amber-500 font-bold">★</span>
            <span>标记为重要转折点</span>
          </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={formattedData} margin={{ top: 80, right: 20, bottom: 20, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis 
            dataKey="year" 
            stroke="#94a3b8" 
            tick={{ fill: '#64748b', fontSize: 12 }} 
            tickLine={false}
            axisLine={false}
            dy={10}
          />
          <YAxis 
            domain={[0, 100]} 
            stroke="#94a3b8" 
            tick={{ fill: '#64748b', fontSize: 12 }} 
            tickLine={false}
            axisLine={false}
            dx={-10}
            label={{ value: '运势分', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 12 }}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#0f172a', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
            itemStyle={{ color: '#0f172a' }}
            formatter={(value: any, name: string) => {
              if (name === 'body') return [`${value[0]} -> ${value[1]}`, '年初 -> 年末'];
              return [value, name];
            }}
            labelFormatter={(label) => `${label}年`}
          />
          
          {/* Candlestick Body & Wick */}
          <Bar dataKey="body" shape={<CandlestickShape />} isAnimationActive={false}>
            {formattedData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.isUp ? '#22c55e' : '#ef4444'} />
            ))}
          </Bar>

          {/* Annotations */}
          {formattedData.map((entry, index) => {
            if (entry.annotation) {
              return (
                <ReferenceDot 
                  key={`anno-${index}`}
                  x={entry.year} 
                  y={entry.high} 
                  r={4} 
                  fill="#f59e0b" 
                  stroke="none"
                  label={{ 
                    position: 'top', 
                    value: `★ ${entry.annotation}`, 
                    fill: '#f59e0b', 
                    fontSize: 11,
                    fontWeight: 'bold'
                  }} 
                />
              );
            }
            return null;
          })}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
