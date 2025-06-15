import DashboardHeader from "@/components/DashboardHeader";
import { KPIWidget } from "@/components/widgets/KPIWidget";
import { TrendChart } from "@/components/widgets/TrendChart";
import { CostVarianceChart } from "@/components/widgets/CostVarianceChart";
import { RecentProjects, type RecentProject } from "@/components/widgets/RecentProjects";
import { Search, ArrowUp, ArrowDown, Hammer } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { dashboardAPI, projectsAPI } from "@/lib/api";
import { useEffect, useState } from "react";

const Index = () => {
  const [kpis, setKpis] = useState<any[]>([]);
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>([]);
  const [costVarianceData, setCostVarianceData] = useState<any[]>([]);

  // Fetch dashboard stats
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: dashboardAPI.getStats,
  });

  // Fetch cost accuracy data
  const { data: accuracyData } = useQuery({
    queryKey: ['cost-accuracy'],
    queryFn: dashboardAPI.getCostAccuracy,
  });

  useEffect(() => {
    if (dashboardData) {
      // Transform API data to KPI format
      const kpiData = [
        {
          title: "Active Projects",
          value: dashboardData.active_projects || 0,
          subtitle: "In progress",
          trend: dashboardData.active_projects > 0 ? "up" : "neutral" as const,
          trendValue: `${dashboardData.active_projects}`,
          icon: <Hammer size={20} className="text-blue-500" />,
        },
        {
          title: "Total Projects",
          value: dashboardData.total_projects || 0,
          subtitle: "All time",
          trend: "up" as const,
          trendValue: `${dashboardData.total_projects}`,
          icon: <Search size={20} className="text-blue-500" />,
        },
        {
          title: "Completed Projects",
          value: dashboardData.completed_projects || 0,
          subtitle: "Successfully finished",
          trend: "up" as const,
          trendValue: `${dashboardData.completed_projects}`,
          icon: <ArrowUp size={20} className="text-green-500" />,
        },
        {
          title: "Avg. Estimate",
          value: `$${dashboardData.average_estimate?.toLocaleString() || '0'}`,
          subtitle: "Per project",
          trend: dashboardData.average_estimate > 30000 ? "up" : "down" as const,
          trendValue: `$${Math.round(dashboardData.average_estimate || 0).toLocaleString()}`,
          icon: <ArrowUp size={20} className="text-green-500" />,
        },
      ];
      setKpis(kpiData);

      // Transform recent projects
      if (dashboardData.recent_projects) {
        const projects: RecentProject[] = dashboardData.recent_projects.map((p: any) => ({
          id: p.id.toString(),
          name: p.name,
          client: p.client_name || 'Unknown',
          status: p.status === 'in_progress' ? 'Active' : 
                  p.status === 'completed' ? 'Completed' : 
                  p.status === 'approved' ? 'Approved' : 'Estimated',
          profitMargin: p.estimated_total ? '~10%' : 'TBD', // Calculate from costs if available
          startDate: p.start_date || p.created_date,
          endDate: p.completion_date,
        }));
        setRecentProjects(projects);
      }
    }
  }, [dashboardData]);

  useEffect(() => {
    if (accuracyData && accuracyData.individual_projects) {
      // Transform accuracy data for cost variance chart
      const variance = accuracyData.individual_projects.slice(0, 4).map((p: any) => ({
        project: p.project_type || 'Unknown',
        estimated: p.estimated,
        actual: p.actual,
      }));
      setCostVarianceData(variance);
    }
  }, [accuracyData]);

  // Material price trend data (mock for now - would need new API endpoint)
  const trendData = [
    { date: "Mar", price: 230 },
    { date: "Apr", price: 230 },
    { date: "May", price: 255 },
    { date: "Jun", price: 242 },
    { date: "Jul", price: 263 },
    { date: "Aug", price: 269 },
    { date: "Sep", price: 271 },
    { date: "Oct", price: 272 },
  ];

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

  return (
    <div className="min-h-screen bg-background flex flex-col w-full">
      <DashboardHeader />
      <main className="relative z-0 w-full flex-1 px-8 pb-8 flex flex-col gap-6">
        {/* KPI Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 w-full">
          {kpis.map((kpi, idx) => (
            <KPIWidget key={idx} {...kpi} />
          ))}
        </section>
        {/* Analytics widgets row */}
        <section className="grid grid-cols-1 xl:grid-cols-7 gap-6 w-full">
          <div className="col-span-1 xl:col-span-3">
            <TrendChart data={trendData} />
          </div>
          <div className="col-span-1 xl:col-span-4">
            {costVarianceData.length > 0 && (
              <CostVarianceChart data={costVarianceData} />
            )}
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
