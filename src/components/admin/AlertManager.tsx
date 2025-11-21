import { useState, useEffect } from "react";
import { plantService } from "@/services/plantService";
import { alertService } from "@/services/alertService";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, PlusCircle, CheckCircle, Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type PowerPlant = Database["public"]["Tables"]["power_plants"]["Row"];
type Alert = Database["public"]["Tables"]["alerts"]["Row"];
type AlertConfiguration = Database["public"]["Tables"]["alert_configurations"]["Row"];
type AlertConfigurationInsert = Database["public"]["Tables"]["alert_configurations"]["Insert"];

export function AlertManager() {
  const [plants, setPlants] = useState<PowerPlant[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [configurations, setConfigurations] = useState<AlertConfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<AlertConfiguration | null>(null);
  const { toast } = useToast();

  const [configFormData, setConfigFormData] = useState<Partial<AlertConfigurationInsert>>({
    plant_id: "",
    name: "Low Output",
    metric: "power_output_mw",
    threshold_operator: "less_than",
    threshold_value: 0,
    severity: "warning",
    is_active: true,
    notification_email: "",
    description: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [plantsData, alertsData, configsData] = await Promise.all([
        plantService.getAll(),
        alertService.getAll(false),
        alertService.getConfigurations(),
      ]);
      setPlants(plantsData);
      setAlerts(alertsData as any);
      setConfigurations(configsData as any);
    } catch (error) {
      console.error("Error loading alert data:", error);
      toast({
        title: "Error",
        description: "Failed to load alert data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResolveAlert = async (id: string) => {
    try {
      await alertService.resolve(id);
      toast({
        title: "Success",
        description: "Alert resolved successfully",
      });
      loadData();
    } catch (error) {
      console.error("Error resolving alert:", error);
      toast({
        title: "Error",
        description: "Failed to resolve alert",
        variant: "destructive",
      });
    }
  };

  const handleDeleteAlert = async (id: string) => {
    if (!confirm("Are you sure you want to delete this alert?")) return;

    try {
      await alertService.delete(id);
      toast({
        title: "Success",
        description: "Alert deleted successfully",
      });
      loadData();
    } catch (error) {
      console.error("Error deleting alert:", error);
      toast({
        title: "Error",
        description: "Failed to delete alert",
        variant: "destructive",
      });
    }
  };

  const handleConfigSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingConfig) {
        await alertService.updateConfiguration(editingConfig.id, configFormData);
        toast({
          title: "Success",
          description: "Alert configuration updated successfully",
        });
      } else {
        await alertService.createConfiguration(configFormData as AlertConfigurationInsert);
        toast({
          title: "Success",
          description: "Alert configuration created successfully",
        });
      }
      setIsConfigDialogOpen(false);
      resetConfigForm();
      loadData();
    } catch (error) {
      console.error("Error saving configuration:", error);
      toast({
        title: "Error",
        description: "Failed to save configuration",
        variant: "destructive",
      });
    }
  };

  const handleEditConfig = (config: AlertConfiguration) => {
    setEditingConfig(config);
    setConfigFormData({
      plant_id: config.plant_id,
      name: config.name,
      metric: config.metric,
      threshold_operator: config.threshold_operator,
      threshold_value: config.threshold_value,
      severity: config.severity,
      is_active: config.is_active,
      notification_email: config.notification_email || "",
      description: config.description || "",
    });
    setIsConfigDialogOpen(true);
  };

  const handleDeleteConfig = async (id: string) => {
    if (!confirm("Are you sure you want to delete this configuration?")) return;

    try {
      await alertService.deleteConfiguration(id);
      toast({
        title: "Success",
        description: "Configuration deleted successfully",
      });
      loadData();
    } catch (error) {
      console.error("Error deleting configuration:", error);
      toast({
        title: "Error",
        description: "Failed to delete configuration",
        variant: "destructive",
      });
    }
  };

  const handleToggleConfig = async (id: string, enabled: boolean) => {
    try {
      await alertService.updateConfiguration(id, { is_active: enabled });
      toast({
        title: "Success",
        description: `Configuration ${enabled ? "enabled" : "disabled"} successfully`,
      });
      loadData();
    } catch (error) {
      console.error("Error toggling configuration:", error);
      toast({
        title: "Error",
        description: "Failed to toggle configuration",
        variant: "destructive",
      });
    }
  };

  const resetConfigForm = () => {
    setEditingConfig(null);
    setConfigFormData({
      plant_id: "",
      name: "Low Output",
      metric: "power_output_mw",
      threshold_operator: "less_than",
      threshold_value: 0,
      severity: "warning",
      is_active: true,
      notification_email: "",
      description: "",
    });
  };

  const getSeverityBadge = (severity: string) => {
    const variants: Record<string, "default" | "destructive" | "secondary"> = {
      critical: "destructive",
      warning: "secondary",
      info: "default",
    };
    return (
      <Badge variant={variants[severity] || "default"}>
        {severity.toUpperCase()}
      </Badge>
    );
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "—";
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
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Alert Management
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="active">Active Alerts ({alerts.length})</TabsTrigger>
            <TabsTrigger value="configurations">Configurations ({configurations.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            {loading ? (
              <p className="text-center py-8 text-muted-foreground">Loading alerts...</p>
            ) : alerts.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No active alerts. Your system is running smoothly!</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Plant</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Severity</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {alerts.map((alert) => (
                    <TableRow key={alert.id}>
                      <TableCell>{formatDateTime(alert.timestamp)}</TableCell>
                      <TableCell>{(alert as any).power_plants?.name || "—"}</TableCell>
                      <TableCell>{alert.title}</TableCell>
                      <TableCell>{getSeverityBadge(alert.severity)}</TableCell>
                      <TableCell>{alert.message}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleResolveAlert(alert.id)}
                            className="gap-2"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Resolve
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteAlert(alert.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </TabsContent>

          <TabsContent value="configurations" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={isConfigDialogOpen} onOpenChange={(open) => {
                setIsConfigDialogOpen(open);
                if (!open) resetConfigForm();
              }}>
                <DialogTrigger asChild>
                  <Button className="gap-2">
                    <PlusCircle className="w-4 h-4" />
                    Add Configuration
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingConfig ? "Edit Alert Configuration" : "Add Alert Configuration"}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleConfigSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="config_plant">Plant *</Label>
                        <Select
                          value={configFormData.plant_id ?? undefined}
                          onValueChange={(value) => setConfigFormData({ ...configFormData, plant_id: value })}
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
                        <Label htmlFor="name">Rule Name *</Label>
                        <Input
                          id="name"
                          value={configFormData.name ?? ""}
                          onChange={(e) => setConfigFormData({ ...configFormData, name: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                        <Label htmlFor="metric">Metric *</Label>
                        <Select
                          value={configFormData.metric}
                          onValueChange={(value) => setConfigFormData({ ...configFormData, metric: value as any })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="power_output_mw">Power Output</SelectItem>
                            <SelectItem value="efficiency">Efficiency</SelectItem>
                            <SelectItem value="temperature_c">Temperature</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="threshold_operator">Operator *</Label>
                        <Select
                          value={configFormData.threshold_operator}
                          onValueChange={(value) => setConfigFormData({ ...configFormData, threshold_operator: value as any })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="less_than">Less Than</SelectItem>
                            <SelectItem value="greater_than">Greater Than</SelectItem>
                            <SelectItem value="equals">Equals</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                        <Label htmlFor="threshold_value">Threshold Value *</Label>
                        <Input
                          id="threshold_value"
                          type="number"
                          step="0.01"
                          value={configFormData.threshold_value ?? 0}
                          onChange={(e) => setConfigFormData({ ...configFormData, threshold_value: parseFloat(e.target.value) })}
                          required
                        />
                      </div>
                       <div className="space-y-2">
                        <Label htmlFor="severity">Severity *</Label>
                        <Select
                          value={configFormData.severity}
                          onValueChange={(value) => setConfigFormData({ ...configFormData, severity: value as any })}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="info">Info</SelectItem>
                            <SelectItem value="warning">Warning</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="notification_email">Notification Email</Label>
                      <Input
                        id="notification_email"
                        type="email"
                        value={configFormData.notification_email ?? ""}
                        onChange={(e) => setConfigFormData({ ...configFormData, notification_email: e.target.value })}
                        placeholder="admin@example.com"
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="is_active"
                        checked={configFormData.is_active}
                        onCheckedChange={(checked) => setConfigFormData({ ...configFormData, is_active: checked })}
                      />
                      <Label htmlFor="is_active">Enable this configuration</Label>
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                      <Button type="button" variant="outline" onClick={() => setIsConfigDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">
                        {editingConfig ? "Update" : "Create"} Configuration
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {loading ? (
              <p className="text-center py-8 text-muted-foreground">Loading configurations...</p>
            ) : configurations.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No alert configurations. Add your first configuration to get started.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Plant</TableHead>
                    <TableHead>Rule Name</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {configurations.map((config) => (
                    <TableRow key={config.id}>
                      <TableCell>{(config as any).power_plants?.name || "—"}</TableCell>
                      <TableCell>{config.name}</TableCell>
                      <TableCell>
                        {`Metric ${config.metric} ${config.threshold_operator.replace(/_/g, " ")} ${config.threshold_value}`}
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={config.is_active}
                          onCheckedChange={(checked) => handleToggleConfig(config.id, checked)}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditConfig(config)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteConfig(config.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
