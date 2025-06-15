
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

export function CostVarianceChart({ data, className }: CostVarianceChartProps) {
  return (
    <Card className={`animate-fade-in shadow-xl ${className}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">Estimated vs Actual Costs</CardTitle>
      </CardHeader>
      <CardContent className="h-56 pl-2 pr-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="project" fontSize={12} />
            <YAxis fontSize={12} width={35} />
            <Tooltip />
            <Legend />
            <Bar dataKey="estimated" fill="#a7f3d0" name="Estimated" />
            <Bar dataKey="actual" fill="#2563eb" name="Actual" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
