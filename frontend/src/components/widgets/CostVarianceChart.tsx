
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export interface CostVarianceData {
  project: string;
  estimated: number;
  actual: number;
}

interface CostVarianceChartProps {
  data: CostVarianceData[];
  className?: string;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const estimated = payload[0].value;
    const actual = payload[1].value;
    const variance = actual ? ((actual - estimated) / estimated * 100).toFixed(1) : 0;
    
    return (
      <div className="bg-white p-3 border rounded-lg shadow-lg">
        <p className="font-medium">{label}</p>
        <p className="text-sm text-gray-600">
          <span className="text-green-600">Estimated: ${estimated?.toLocaleString()}</span>
        </p>
        <p className="text-sm text-gray-600">
          <span className="text-blue-600">Actual: ${actual?.toLocaleString()}</span>
        </p>
        <p className="text-sm font-medium">
          Variance: <span className={Number(variance) > 0 ? "text-red-600" : "text-green-600"}>
            {variance}%
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export function CostVarianceChart({ data, className }: CostVarianceChartProps) {
  const hasData = data && data.length > 0;

  return (
    <Card className={`animate-fade-in shadow-xl ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Estimated vs Actual Costs
          {hasData && (
            <span className="ml-2 text-xs text-gray-500">
              ({data.length} projects analyzed)
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="h-56 pl-2 pr-2">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="project" 
                fontSize={12} 
                tick={{ fill: '#6b7280' }}
                angle={-45}
                textAnchor="end"
                height={60}
              />
              <YAxis 
                fontSize={12} 
                width={60}
                tick={{ fill: '#6b7280' }}
                tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="estimated" fill="#a7f3d0" name="Estimated" radius={[2, 2, 0, 0]} />
              <Bar dataKey="actual" fill="#2563eb" name="Actual" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-full text-center">
            <div>
              <p className="text-gray-500 text-sm">No cost comparison data available</p>
              <p className="text-gray-400 text-xs mt-1">Complete projects with actual costs to see analysis</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
