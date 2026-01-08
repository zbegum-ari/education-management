import { Card } from './Card';

interface ChartData {
  label: string;
  value: number;
  color?: string;
}

interface SimpleChartProps {
  title?: string;
  data: ChartData[];
  type?: 'bar' | 'line';
}

export const SimpleChart = ({ title, data, type = 'bar' }: SimpleChartProps) => {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  if (type === 'bar') {
    return (
      <Card>
        {title && <h3 className="text-lg font-bold mb-4">{title}</h3>}
        <div className="space-y-3">
          {data.map((item, index) => (
            <div key={index}>
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-300">{item.label}</span>
                <span className="text-sm font-medium text-blue-400">{item.value}</span>
              </div>
              <div className="h-4 bg-blue-950/60 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    item.color || 'bg-gradient-to-r from-blue-500 to-blue-600'
                  }`}
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  }

  // Line chart (simple representation)
  return (
    <Card>
      {title && <h3 className="text-lg font-bold mb-4">{title}</h3>}
      <div className="relative h-48">
        <svg className="w-full h-full" viewBox="0 0 400 200">
          <polyline
            fill="none"
            stroke="rgb(59, 130, 246)"
            strokeWidth="3"
            points={data
              .map(
                (item, index) =>
                  `${(index / (data.length - 1)) * 380 + 10},${
                    190 - (item.value / maxValue) * 170
                  }`
              )
              .join(' ')}
          />
          {data.map((item, index) => (
            <circle
              key={index}
              cx={(index / (data.length - 1)) * 380 + 10}
              cy={190 - (item.value / maxValue) * 170}
              r="4"
              fill="rgb(59, 130, 246)"
            />
          ))}
        </svg>
        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-400">
          {data.map((item, index) => (
            <span key={index}>{item.label}</span>
          ))}
        </div>
      </div>
    </Card>
  );
};

