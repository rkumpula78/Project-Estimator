
import DashboardHeader from "@/components/DashboardHeader";
import { KPIWidget } from "@/components/widgets/KPIWidget";
import { TrendChart } from "@/components/widgets/TrendChart";
import { ProfitabilityChart, type ProfitabilityData } from "@/components/widgets/ProfitabilityChart";
import { RecentProjects, type RecentProject } from "@/components/widgets/RecentProjects";
import { Search, ArrowUp, Hammer, AlertCircle, Percent, Clock, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { dashboardAPI } from "@/lib/api";
import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

const Index = () => {
  const [kpis, setKpis] = useState<any[]>([]);
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([]);
  const [profitabilityData, setProfitabilityData] = useState<ProfitabilityData[]>([]);
  const [trendData, setTrendData] = useState<{ date: string; price: number }[]>([]);

  // Fetch dashboard stats
  const { data: dashboardData, isLoading: dashboardLoading, error: dashboardError } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardAPI.getStats,
    retry: 1,
  });

  // Fetch profitability data
  const { data: profitabilityApiData, error: profitabilityError } = useQuery({
    queryKey: ['profitability'],
    queryFn: dashboardAPI.getProfitabilityByType,
    retry: 1,
  });

  // Fetch material cost trends data
  const { data: trendsApiData, error: trendsError } = useQuery({
    queryKey: ['trends'],
    queryFn: dashboardAPI.getMaterialCostTrends,
    retry: 1,
  });

  useEffect(() => {
    if (dashboardData) {
      const { enhanced_analytics: analytics } = dashboardData;
      // Transform API data to KPI format
      const kpiData = [
        {
          title: "Active Projects",
          value: dashboardData.active_projects || 0,
          subtitle: "In progress",
          icon: <Hammer size={20} className="text-blue-500" />,
        },
        {
          title: "Avg. Profit Margin",
          value: `${analytics?.avg_profit_margin || 0}%`,
          subtitle: "On completed projects",
          icon: <Percent size={20} className="text-green-500" />,
        },
        {
          title: "Timeline Accuracy",
          value: `${analytics?.avg_timeline_accuracy || 0}%`,
          subtitle: "Ahead of schedule",
          icon: <Clock size={20} className="text-yellow-500" />,
        },
        {
          title: "Labor Efficiency",
          value: `${analytics?.labor_efficiency || 0}%`,
          subtitle: "Under estimated hours",
          icon: <Users size={20} className="text-indigo-500" />,
        },
      ];
      setKpis(kpiData);

      // Transform recent projects
      if (dashboardData.recent_projects) {
        const projects: RecentProject[] = dashboardData.recent_projects.map((p: any) => ({
          id: p.id.toString(),
          name: p.name,
          client: p.client_name || 'Unknown',
          status: p.status,
          profitMargin: p.actual_total && p.estimated_total ? ((p.estimated_total - p.actual_total) / p.estimated_total * 100) : 0,
          startDate: p.start_date || p.created_date,
          endDate: p.completion_date,
        }));
        setRecentProjects(projects);
      }
    }
  }, [dashboardData]);

  useEffect(() => {
    if (profitabilityApiData) {
      setProfitabilityData(profitabilityApiData);
    }
  }, [profitabilityApiData]);

  useEffect(() => {
    if (trendsApiData) {
      const formattedData = trendsApiData.map((d: any) => ({
        ...d,
        date: new Date(d.date).toLocaleDateString('en-US', { month: 'short' }),
      }));
      setTrendData(formattedData);
    }
  }, [trendsApiData]);

  if (dashboardLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const anyError = dashboardError || profitabilityError || trendsError;

  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <DashboardHeader />
      <main className="relative z-0 w-full flex-1 px-8 pb-8 flex flex-col gap-6">
        {/* Show connection error if backend is down */}
        {anyError && (
          <Alert className="border-orange-200 bg-orange-50">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              Unable to connect to backend server. Some data may be unavailable. 
              Please ensure your Flask server is running on port 5002.
            </AlertDescription>
          </Alert>
        )}

        {/* KPI Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 w-full">
          {kpis.length > 0 ? kpis.map((kpi, idx) => (
            <KPIWidget key={idx} {...kpi} />
          )) : (
            // Fallback KPIs when no data
            Array.from({length: 4}).map((_, idx) => (
              <KPIWidget 
                key={idx}
                title={["Active Projects", "Profit Margin", "Timeline Accuracy", "Labor Efficiency"][idx]}
                value="--"
                subtitle="No data"
                icon={[<Hammer size={20} />, <Percent size={20} />, <Clock size={20} />, <Users size={20} />][idx]}
              />
            ))
          )}
        </section>

        {/* Analytics widgets row */}
        <section className="grid grid-cols-1 xl:grid-cols-7 gap-6 w-full">
          <div className="col-span-1 xl:col-span-3">
            <TrendChart data={trendData} />
          </div>
          <div className="col-span-1 xl:col-span-4">
            <ProfitabilityChart data={profitabilityData} />
          </div>
        </section>

        {/* Recent projects */}
        <section className="w-full">
          <RecentProjects projects={recentProjects} />
        </section>
      </main>
    </div>
  );
};

export default Index;
