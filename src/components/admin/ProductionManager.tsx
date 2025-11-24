import { useState, useEffect } from "react";
import { plantService } from "@/services/plantService";
import { productionService } from "@/services/productionService";
import { userService } from "@/services/userService";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart3, PlusCircle, RefreshCw, Layers } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { scrapingService } from "@/services/scrapingService";
import type { Database } from "@/integrations/supabase/types";
import { Badge } from "@/components/ui/badge";

type PowerPlant = Database["public"]["Tables"]["power_plants"]["Row"];
type ProductionLog = Database["public"]["Tables"]["production_logs"]["Row"];
type ProductionLogInsert = Database["public"]["Tables"]["production_logs"]["Insert"];

export function ProductionManager() {
  const [plants, setPlants] = useState<PowerPlant[]>([]);
  const [logs, setLogs] = useState<ProductionLog[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState<Partial<ProductionLogInsert>>({
    plant_id: "",
    power_output_mw: 0,
    timestamp: new Date().toISOString().slice(0, 16),
    efficiency: 0,
    water_flow_m3s: 0,
    temperature_c: 0,
  });

  useEffect(() => {
    checkPermissions();
    loadData();
  }, []);

  useEffect(() => {
    if (selectedPlant && selectedPlant !== "all") {
      loadPlantLogs(selectedPlant);
    } else {
      loadRecentLogs();
    }
  }, [selectedPlant]);

  const checkPermissions = async () => {
    try {
      const isSuper = await userService.isSuperAdmin();
      setIsSuperAdmin(isSuper);
    } catch (error) {
      console.error("Error checking permissions:", error);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get current user profile
      const profile = await userService.getCurrentUserProfile();
      const isSuperAdmin = profile.role === "superadmin";
      setIsSuperAdmin(isSuperAdmin);

      // Load all plants
      const allPlants = await plantService.getAll();

      // Filter plants based on user permissions
      if (isSuperAdmin) {
        // Superadmin sees all operational plants
        setPlants(allPlants.filter(p => p.status === "operational"));
      } else {
        // Regular users only see their assigned plants
        const userPlants = await userService.getUserPlants(profile.id);
        const userPlantIds = userPlants.map(up => up.plant_id);
        const filteredPlants = allPlants.filter(
          p => p.status === "operational" && userPlantIds.includes(p.id)
        );
        setPlants(filteredPlants);
      }

      // Load production logs (service handles filtering internally)
      loadRecentLogs();
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadPlants = async () => {
    // This method is now replaced by loadData(), but keeping for backward compatibility
    try {
      const data = await plantService.getAll();
      setPlants(data.filter(p => p.status === "operational"));
    } catch (error) {
      console.error("Error loading plants:", error);
    }
  };

  const loadRecentLogs = async () => {
    try {
      setLoading(true);
      const data = await productionService.getRecent(50);
      setLogs(data as any);
    } catch (error) {
      console.error("Error loading logs:", error);
      toast({
        title: "Error",
        description: "Failed to load production logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadPlantLogs = async (plantId: string) => {
    try {
      setLoading(true);
      const data = await productionService.getByPlantId(plantId, 50);
      setLogs(data as any);
    } catch (error) {
      console.error("Error loading plant logs:", error);
      toast({
        title: "Error",
        description: "Failed to load plant logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleScrapeAndUpdate = async () => {
    if (!selectedPlant || selectedPlant === "all") {
      toast({
        title: "Select a Plant",
        description: "Please select a specific plant before scraping data",
        variant: "destructive",
      });
      return;
    }

    try {
      setScraping(true);
      toast({
        title: "Scraping...",
        description: "Fetching water flow data from WeinCloud dashboard",
      });

      const scrapedData = await scrapingService.scrapeWaterFlow();
      
      if (!scrapedData) {
        throw new Error("No data returned from scraping");
      }

      const plant = plants.find(p => p.id === selectedPlant);
      if (!plant) {
        throw new Error("Selected plant not found");
      }

      const estimatedPower = scrapingService.calculatePowerFromFlow(
        scrapedData.waterFlow,
        10,
        0.85
      );

      const logData: ProductionLogInsert = {
        plant_id: selectedPlant,
        power_output_mw: estimatedPower,
        water_flow_m3s: scrapedData.waterFlow / 1000,
        timestamp: scrapedData.timestamp,
        efficiency: 85,
        temperature_c: null,
      };

      await productionService.create(logData);

      toast({
        title: "Success!",
        description: `Water flow: ${scrapedData.waterFlow} l/s recorded successfully`,
      });

      loadPlantLogs(selectedPlant);
    } catch (error) {
      console.error("Scraping error:", error);
      toast({
        title: "Scraping Failed",
        description: error instanceof Error ? error.message : "Failed to scrape and update data",
        variant: "destructive",
      });
    } finally {
      setScraping(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productionService.create(formData as ProductionLogInsert);
      toast({
        title: "Success",
        description: "Production log added successfully",
      });
      setIsDialogOpen(false);
      resetForm();
      if (selectedPlant && selectedPlant !== "all") {
        loadPlantLogs(selectedPlant);
      } else {
        loadRecentLogs();
      }
    } catch (error) {
      console.error("Error saving log:", error);
      toast({
        title: "Error",
        description: "Failed to save production log",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      plant_id: "",
      power_output_mw: 0,
      timestamp: new Date().toISOString().slice(0, 16),
      efficiency: 0,
      water_flow_m3s: 0,
      temperature_c: 0,
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Production Data
          </CardTitle>
          <Select value={selectedPlant} onValueChange={setSelectedPlant}>
            <SelectTrigger className="w-[250px]">
              <SelectValue placeholder="All Plants" />
            </SelectTrigger>
            <SelectContent>
              {isSuperAdmin && <SelectItem value="all">All Plants</SelectItem>}
              {plants.map((plant) => (
                <SelectItem key={plant.id} value={plant.id}>
                  {plant.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="gap-2"
            onClick={handleScrapeAndUpdate}
            disabled={scraping || selectedPlant === "all"}
          >
            <RefreshCw className={`w-4 h-4 ${scraping ? "animate-spin" : ""}`} />
            {scraping ? "Scraping..." : "Scrape WeinCloud"}
          </Button>
          <Button className="gap-2" onClick={() => setIsDialogOpen(true)}>
            <PlusCircle className="w-4 h-4" />
            Add Log
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-center py-8 text-muted-foreground">Loading production data...</p>
        ) : logs.length === 0 ? (
          <p className="text-center py-8 text-muted-foreground">No production logs found. Add your first log to get started.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Plant</TableHead>
                  <TableHead>Power Output</TableHead>
                  <TableHead>Efficiency</TableHead>
                  <TableHead>Water Flow</TableHead>
                  <TableHead>Temperature</TableHead>
                  <TableHead>Records</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => {
                  const recordCount = (log as any).record_count || 1;
                  const isAggregated = recordCount > 1;
                  const aggregationType = isAggregated ? 'AVG' : 'RAW';
                  
                  return (
                    <TableRow key={log.id} className={isAggregated ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''}>
                      <TableCell>{formatDateTime(log.timestamp)}</TableCell>
                      <TableCell>{(log as any).power_plants?.name || "—"}</TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {log.power_output_mw} MW
                          {isAggregated && (
                            <Badge variant="outline" className="text-xs">
                              {aggregationType}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {log.efficiency ? `${log.efficiency}%` : "—"}
                          {isAggregated && log.efficiency && (
                            <Badge variant="outline" className="text-xs">
                              {aggregationType}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {log.water_flow_m3s ? `${log.water_flow_m3s} m³/s` : "—"}
                          {isAggregated && log.water_flow_m3s && (
                            <Badge variant="outline" className="text-xs">
                              {aggregationType}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {log.temperature_c ? `${log.temperature_c}°C` : "—"}
                          {isAggregated && log.temperature_c && (
                            <Badge variant="outline" className="text-xs">
                              {aggregationType}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {isAggregated ? (
                          <Badge variant="secondary" className="gap-1">
                            <Layers className="w-3 h-3" />
                            {recordCount} records
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">
                            Single
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) resetForm();
        }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Production Log</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="plant">Plant *</Label>
                  <Select
                    value={formData.plant_id}
                    onValueChange={(value) => setFormData({ ...formData, plant_id: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a plant" />
                    </SelectTrigger>
                    <SelectContent>
                      {plants.map((plant) => (
                        <SelectItem key={plant.id} value={plant.id}>
                          {plant.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timestamp">Timestamp *</Label>
                  <Input
                    id="timestamp"
                    type="datetime-local"
                    value={formData.timestamp}
                    onChange={(e) => setFormData({ ...formData, timestamp: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="power_output">Power Output (MW) *</Label>
                  <Input
                    id="power_output"
                    type="number"
                    step="0.01"
                    value={formData.power_output_mw}
                    onChange={(e) => setFormData({ ...formData, power_output_mw: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="efficiency">Efficiency (%)</Label>
                  <Input
                    id="efficiency"
                    type="number"
                    step="0.01"
                    value={formData.efficiency ?? ""}
                    onChange={(e) => setFormData({ ...formData, efficiency: parseFloat(e.target.value) || null })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="water_flow">Water Flow (m³/s)</Label>
                  <Input
                    id="water_flow"
                    type="number"
                    step="0.01"
                    value={formData.water_flow_m3s ?? ""}
                    onChange={(e) => setFormData({ ...formData, water_flow_m3s: parseFloat(e.target.value) || null })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="temperature">Temperature (°C)</Label>
                  <Input
                    id="temperature"
                    type="number"
                    step="0.1"
                    value={formData.temperature_c ?? ""}
                    onChange={(e) => setFormData({ ...formData, temperature_c: parseFloat(e.target.value) || null })}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Add Log</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
