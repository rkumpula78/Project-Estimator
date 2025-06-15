
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface KPIWidgetProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: "up" | "down";
  trendValue?: string;
  icon?: React.ReactNode;
  className?: string;
}

export const KPIWidget = ({
  title,
  value,
  subtitle,
  trend,
  trendValue,
  icon,
  className,
}: KPIWidgetProps) => (
  <Card className={cn("p-0 animate-fade-in shadow-xl", className)}>
    <CardHeader className="pb-2 flex flex-row items-center justify-between">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold text-primary">{value}</div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
        {trend && (
          <span
            className={trend === "up" ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}
          >
            {trend === "up" ? "▲" : "▼"} {trendValue}
          </span>
        )}
        {subtitle && <span className="ml-1">{subtitle}</span>}
      </div>
    </CardContent>
  </Card>
);
