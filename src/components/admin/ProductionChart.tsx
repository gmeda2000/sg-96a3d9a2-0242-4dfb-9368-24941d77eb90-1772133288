
import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { productionService } from "@/services/productionService";
import { plantService } from "@/services/plantService";
import { TrendingUp, Activity } from "lucide-react";
import type { Database } from "@/integrations/supabase/types";

type PowerPlant = Database["public"]["Tables"]["power_plants"]["Row"];

export function ProductionChart() {
  const [plants, setPlants] = useState<PowerPlant[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<string>("all");
  const [timeRange, setTimeRange] = useState<string>("7");
  const [chartData, setChartData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalProduction: 0,
    avgProduction: 0,
    peakProduction: 0,
    efficiency: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPlants();
  }, []);

  useEffect(() => {
    loadProductionData();
  }, [selectedPlant, timeRange]);

  const loadPlants = async () => {
    try {
      const data = await plantService.getAll();
      setPlants(data);
    } catch (error) {
      console.error("Error loading plants:", error);
    }
  };

  const loadProductionData = async () => {
    try {
      setLoading(true);
      const days = parseInt(timeRange);
      const data = await productionService.getProductionHistory(days);

      let filteredData = data;
      if (selectedPlant !== "all") {
        filteredData = data?.filter((d: any) => d.plant_id === selectedPlant) || [];
      }

      const groupedByDay = filteredData?.reduce((acc: any, log: any) => {
        const date = new Date(log.timestamp).toLocaleDateString();
        if (!acc[date]) {
          acc[date] = { date, total: 0, count: 0 };
        }
        acc[date].total += log.power_output_mw;
        acc[date].count += 1;
        return acc;
      }, {});

      const chartArray = Object.values(groupedByDay || {}).map((item: any) => ({
        date: item.date,
        production: (item.total / item.count).toFixed(2),
      }));

      setChartData(chartArray);

      const totalProd = filteredData?.reduce((sum: number, log: any) => sum + log.power_output_mw, 0) || 0;
      const avgProd = filteredData?.length ? totalProd / filteredData.length : 0;
      const peakProd = filteredData?.length ? Math.max(...filteredData.map((log: any) => log.power_output_mw)) : 0;

      setStats({
        totalProduction: totalProd,
        avgProduction: avgProd,
        peakProduction: peakProd,
        efficiency: 85.5,
      });
    } catch (error) {
      console.error("Error loading production data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Production Analytics
          </CardTitle>
          <div className="flex gap-2">
            <Select value={selectedPlant} onValueChange={setSelectedPlant}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Plant" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Plants</SelectItem>
                {plants.map((plant) => (
                  <SelectItem key={plant.id} value={plant.id}>
                    {plant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 Days</SelectItem>
                <SelectItem value="14">Last 14 Days</SelectItem>
                <SelectItem value="30">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Activity className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Total Production</p>
                <p className="text-2xl font-bold">{stats.totalProduction.toFixed(2)} MW</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Average</p>
                <p className="text-2xl font-bold">{stats.avgProduction.toFixed(2)} MW</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Peak Output</p>
                <p className="text-2xl font-bold">{stats.peakProduction.toFixed(2)} MW</p>
              </div>
              <div className="p-4 border rounded-lg">
                <p className="text-sm text-muted-foreground">Efficiency</p>
                <p className="text-2xl font-bold">{stats.efficiency}%</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium">Production Trend</h4>
              {chartData.length === 0 ? (
                <p className="text-center py-8 text-muted-foreground">No production data available for the selected period.</p>
              ) : (
                <div className="space-y-2">
                  {chartData.map((item, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground w-24">{item.date}</span>
                      <div className="flex-1 h-8 bg-muted rounded-lg overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{
                            width: `${(parseFloat(item.production) / stats.peakProduction) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium w-20 text-right">{item.production} MW</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
