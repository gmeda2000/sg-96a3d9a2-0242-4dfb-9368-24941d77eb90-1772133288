
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { useAuth } from "@/lib/supabase-auth";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Power, AlertTriangle, BarChart, HardHat, ArrowLeft, Shield, Activity, PlusCircle, Settings, Book } from "lucide-react";
import { StatCounter } from "@/components/StatCounter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();
  
  const [stats, setStats] = useState({
    totalPlants: 0,
    onlinePlants: 0,
    totalProduction: 0,
    unresolvedAlerts: 0,
    activePlants: 0,
    averageEfficiency: 0,
  });

  const quickActions = [
    {
      title: t("admin.addPlant"),
      description: t("admin.addPlantDesc"),
      icon: PlusCircle,
    },
    {
      title: t("admin.manageAlerts"),
      description: t("admin.manageAlertsDesc"),
      icon: AlertTriangle,
    },
    {
      title: t("admin.configuration"),
      description: t("admin.configurationDesc"),
      icon: Settings,
    },
    {
      title: t("admin.documentation"),
      description: t("admin.documentationDesc"),
      icon: Book,
    },
  ];

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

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
            <Badge variant="secondary">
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
              {t("admin.welcomeSubtitle")}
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
                  <StatCounter end={stats.onlinePlants} />
                </div>
                <p className="text-sm text-muted-foreground">{t("admin.onlinePlantsDesc")}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("admin.currentProduction")}</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <StatCounter end={stats.totalProduction} decimals={2} /> MW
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
                  <StatCounter end={stats.unresolvedAlerts} />
                </div>
                <p className="text-sm text-muted-foreground">{t("admin.activeAlertsDesc")}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{t("admin.operators")}</CardTitle>
                <HardHat className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <StatCounter end={1} />
                </div>
                <p className="text-sm text-muted-foreground">{t("admin.operatorsDesc")}</p>
              </CardContent>
            </Card>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4">{t("admin.quickActions")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {quickActions.map((action, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <action.icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{action.title}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{t("admin.aiMonitoring")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg">
                  <Activity className="w-5 h-5 text-primary mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{t("admin.allSystemsOperational")}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {t("admin.monitoringDesc")}
                    </p>
                  </div>
                  <Badge variant="secondary">{t("admin.live")}</Badge>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4 pt-4">
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-primary">24/7</p>
                    <p className="text-sm text-muted-foreground mt-1">{t("admin.monitoring")}</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-secondary">{stats.activePlants}</p>
                    <p className="text-sm text-muted-foreground mt-1">{t("admin.onlinePlantsShort")}</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-accent">{stats.averageEfficiency.toFixed(1)}%</p>
                    <p className="text-sm text-muted-foreground mt-1">{t("admin.averageEfficiency")}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-primary mt-0.5" />
                <div>
                  <p className="text-sm font-medium">{t("admin.supabaseConnected")}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("admin.supabaseDesc")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>{t("admin.plantsList")}</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <p>{t("admin.plantsListEmpty")}</p>
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>{t("admin.recentAlerts")}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{t("admin.alertsListEmpty")}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
