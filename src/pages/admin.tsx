
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuth } from "@/lib/supabase-auth";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Power, AlertTriangle, BarChart, ArrowLeft, Shield, Activity, LayoutDashboard, Key, Users, MonitorSpeaker } from "lucide-react";
import { StatCounter } from "@/components/StatCounter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { PlantManager } from "@/components/admin/PlantManager";
import { ProductionManager } from "@/components/admin/ProductionManager";
import { AlertManager } from "@/components/admin/AlertManager";
import { ProductionChart } from "@/components/admin/ProductionChart";
import { ApiKeyManager } from "@/components/admin/ApiKeyManager";
import { UserManager } from "@/components/admin/UserManager";
import { ScadaMonitor } from "@/components/admin/ScadaMonitor";
import { plantService } from "@/services/plantService";
import { productionService } from "@/services/productionService";
import { alertService } from "@/services/alertService";
import { userService } from "@/services/userService";

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  
  const [stats, setStats] = useState({
    totalPlants: 0,
    onlinePlants: 0,
    totalProduction: 0,
    unresolvedAlerts: 0,
    totalCapacity: 0,
    averageEfficiency: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // Get active tab from URL or default to overview
  const activeTab = (router.query.tab as string) || "overview";

  // Function to change tabs and update URL
  const setActiveTab = (tab: string) => {
    router.push(`/admin?tab=${tab}`, undefined, { shallow: true });
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      checkSuperAdmin();
      loadStats();
    }
  }, [user]);

  const checkSuperAdmin = async () => {
    try {
      const isAdmin = await userService.isSuperAdmin();
      setIsSuperAdmin(isAdmin);
    } catch (error) {
      console.error("Error checking admin status:", error);
    }
  };

  const loadStats = async () => {
    try {
      setLoadingStats(true);
      const [plantStats, production, alertCount] = await Promise.all([
        plantService.getStats(),
        productionService.getTotalProduction(),
        alertService.getUnresolvedCount(),
      ]);

      setStats({
        totalPlants: plantStats.totalPlants,
        onlinePlants: plantStats.onlinePlants,
        totalProduction: production,
        unresolvedAlerts: alertCount,
        totalCapacity: plantStats.totalCapacity,
        averageEfficiency: plantStats.totalPlants > 0 ? (plantStats.onlinePlants / plantStats.totalPlants) * 100 : 0,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoadingStats(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">{t("admin.dashboard")}</h1>
          <p className="text-muted-foreground">{t("admin.gallery.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                {t("admin.backToSite")}
              </Button>
            </Link>
            <div className="h-6 w-px bg-border"></div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <h1 className="text-lg font-bold">{t("admin.dashboard")}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={isSuperAdmin ? "default" : "secondary"} className={isSuperAdmin ? "bg-purple-600" : ""}>
              {isSuperAdmin && <Shield className="w-3 h-3 mr-1" />}
              {user.email}
            </Badge>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">{t("admin.welcomeTitle")}</h2>
            <p className="text-muted-foreground">
              {isSuperAdmin ? "Superadmin Dashboard - Full System Access" : t("admin.welcomeSubtitle")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("admin.onlinePlants")}</CardTitle>
                <Power className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingStats ? "..." : <StatCounter end={stats.onlinePlants} />}
                </div>
                <p className="text-sm text-muted-foreground">
                  of {stats.totalPlants} {t("admin.onlinePlantsDesc")}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("admin.currentProduction")}</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingStats ? "..." : <StatCounter end={stats.totalProduction} decimals={2} />} MW
                </div>
                <p className="text-sm text-muted-foreground">{t("admin.currentProductionDesc")}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("admin.activeAlerts")}</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingStats ? "..." : <StatCounter end={stats.unresolvedAlerts} />}
                </div>
                <p className="text-sm text-muted-foreground">{t("admin.activeAlertsDesc")}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Capacity</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loadingStats ? "..." : <StatCounter end={stats.totalCapacity} decimals={1} />} MW
                </div>
                <p className="text-sm text-muted-foreground">
                  {stats.averageEfficiency.toFixed(1)}% efficiency
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className={`grid w-full ${isSuperAdmin ? 'grid-cols-8' : 'grid-cols-7'}`}>
              <TabsTrigger value="overview" className="gap-2">
                <LayoutDashboard className="w-4 h-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="plants" className="gap-2">
                <Power className="w-4 h-4" />
                Plants
              </TabsTrigger>
              <TabsTrigger value="production" className="gap-2">
                <BarChart className="w-4 h-4" />
                Production
              </TabsTrigger>
              <TabsTrigger value="alerts" className="gap-2">
                <AlertTriangle className="w-4 h-4" />
                Alerts
              </TabsTrigger>
              <TabsTrigger value="analytics" className="gap-2">
                <Activity className="w-4 h-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="api" className="gap-2">
                <Key className="w-4 h-4" />
                API Keys
              </TabsTrigger>
              <TabsTrigger value="scada" className="gap-2">
                <MonitorSpeaker className="w-4 h-4" />
                SCADA
              </TabsTrigger>
              {isSuperAdmin && (
                <TabsTrigger value="users" className="gap-2">
                  <Users className="w-4 h-4" />
                  Users
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="overview" className="space-y-4 mt-6">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>System Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg">
                        <Activity className="w-5 h-5 text-primary mt-0.5" />
                        <div className="flex-1">
                          <p className="font-medium text-sm">{t("admin.allSystemsOperational")}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            All power plants are being monitored in real-time
                          </p>
                        </div>
                        <Badge variant="secondary">{t("admin.live")}</Badge>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="text-center p-4 border rounded-lg">
                          <p className="text-2xl font-bold text-primary">24/7</p>
                          <p className="text-sm text-muted-foreground mt-1">{t("admin.monitoring")}</p>
                        </div>
                        <div className="text-center p-4 border rounded-lg">
                          <p className="text-2xl font-bold text-secondary">{stats.onlinePlants}</p>
                          <p className="text-sm text-muted-foreground mt-1">{t("admin.onlinePlantsShort")}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab("plants")}>
                      <Power className="w-4 h-4 mr-2" />
                      Manage Power Plants
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab("production")}>
                      <BarChart className="w-4 h-4 mr-2" />
                      View Production Data
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab("alerts")}>
                      <AlertTriangle className="w-4 h-4 mr-2" />
                      Configure Alerts
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab("api")}>
                      <Key className="w-4 h-4 mr-2" />
                      Manage API Keys
                    </Button>
                    <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab("scada")}>
                      <MonitorSpeaker className="w-4 h-4 mr-2" />
                      SCADA Monitor
                    </Button>
                    {isSuperAdmin && (
                      <Button variant="outline" className="w-full justify-start" onClick={() => setActiveTab("users")}>
                        <Users className="w-4 h-4 mr-2" />
                        Manage Users
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    System is operational. Use the tabs above to manage plants, production data, alerts, and API keys.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="plants" className="mt-6">
              <PlantManager />
            </TabsContent>

            <TabsContent value="production" className="mt-6">
              <ProductionManager />
            </TabsContent>

            <TabsContent value="alerts" className="mt-6">
              <AlertManager />
            </TabsContent>

            <TabsContent value="analytics" className="mt-6">
              <ProductionChart />
            </TabsContent>

            <TabsContent value="api" className="mt-6">
              <ApiKeyManager />
            </TabsContent>

            <TabsContent value="scada" className="mt-6">
              <ScadaMonitor />
            </TabsContent>

            {isSuperAdmin && (
              <TabsContent value="users" className="mt-6">
                <UserManager />
              </TabsContent>
            )}
          </Tabs>
        </div>
      </main>
    </div>
  );
}
