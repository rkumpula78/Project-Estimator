
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { TrendingUp, DollarSign, Clock, Users } from "lucide-react";

interface QuickStatsProps {
  totalRevenue?: number;
  avgProjectDuration?: number;
  activeCrewMembers?: number;
  profitMargin?: number;
}

export function QuickStats({ 
  totalRevenue = 0, 
  avgProjectDuration = 0, 
  activeCrewMembers = 0, 
  profitMargin = 0 
}: QuickStatsProps) {
  const stats = [
    {
      label: "Total Revenue",
      value: `$${totalRevenue.toLocaleString()}`,
      icon: <DollarSign className="h-4 w-4 text-green-600" />,
      change: "+12.5%"
    },
    {
      label: "Avg Duration",
      value: `${avgProjectDuration} days`,
      icon: <Clock className="h-4 w-4 text-blue-600" />,
      change: "-2.1%"
    },
    {
      label: "Active Crew",
      value: activeCrewMembers.toString(),
      icon: <Users className="h-4 w-4 text-purple-600" />,
      change: "+5"
    },
    {
      label: "Profit Margin",
      value: `${profitMargin}%`,
      icon: <TrendingUp className="h-4 w-4 text-orange-600" />,
      change: "+1.2%"
    }
  ];

  return (
    <Card className="animate-fade-in shadow-xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">Business Metrics</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => (
          <div key={index} className="flex items-center gap-2">
            {stat.icon}
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground truncate">{stat.label}</p>
              <div className="flex items-center gap-1">
                <p className="text-sm font-semibold">{stat.value}</p>
                <span className="text-xs text-green-600">{stat.change}</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
