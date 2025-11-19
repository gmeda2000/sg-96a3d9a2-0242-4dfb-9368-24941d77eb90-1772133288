
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { getCurrentUser, type User } from "@/lib/supabase-auth";
import { getPowerPlants, getActiveAlerts, getTotalProduction } from "@/lib/supabase-queries";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Zap, 
  TrendingUp, 
  Activity, 
  AlertCircle,
  Settings,
  BarChart3,
  Database,
  Shield,
  ArrowLeft,
  Loader2
} from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProduction: 0,
    activePlants: 0,
    averageEfficiency: 0,
    activeAlerts: 0
  });
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    loadDashboardData();
  }, [router]);

  const loadDashboardData = async () => {
    try {
      const currentUser = await getCurrentUser();
      
      if (!currentUser) {
        router.push("/");
        return;
      }

      setUser(currentUser);

      const [plants, alerts, totalProduction] = await Promise.all([
        getPowerPlants(),
        getActiveAlerts(),
        getTotalProduction()
      ]);

      const onlinePlants = plants.filter(p => p.status === "online");
      const avgEfficiency = onlinePlants.length > 0
        ? onlinePlants.reduce((sum, p) => sum + p.efficiency_percent, 0) / onlinePlants.length
        : 0;

      setStats({
        totalProduction: onlinePlants.reduce((sum, p) => sum + p.current_production_mw, 0),
        activePlants: onlinePlants.length,
        averageEfficiency: avgEfficiency,
        activeAlerts: alerts.length
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const dashboardStats = [
    {
      title: "Produzione Attuale",
      value: `${stats.totalProduction.toFixed(1)} MW`,
      icon: Zap,
      trend: "In tempo reale",
      color: "text-primary"
    },
    {
      title: "Efficienza Media",
      value: `${stats.averageEfficiency.toFixed(1)}%`,
      icon: TrendingUp,
      trend: "Ottimale",
      color: "text-secondary"
    },
    {
      title: "Centrali Online",
      value: stats.activePlants.toString(),
      icon: Activity,
      trend: "Operative",
      color: "text-accent"
    },
    {
      title: "Alert Attivi",
      value: stats.activeAlerts.toString(),
      icon: AlertCircle,
      trend: stats.activeAlerts === 0 ? "Nessuno" : "Da Verificare",
      color: stats.activeAlerts > 0 ? "text-destructive" : "text-muted-foreground"
    }
  ];

  const quickActions = [
    {
      title: "Monitoraggio Impianti",
      description: "Visualizza stato in tempo reale",
      icon: Activity,
      href: "#"
    },
    {
      title: "Analytics & Report",
      description: "Dashboard dati e statistiche",
      icon: BarChart3,
      href: "#"
    },
    {
      title: "Gestione Database",
      description: "Configurazione dati storici",
      icon: Database,
      href: "#"
    },
    {
      title: "Impostazioni Sistema",
      description: "Configurazione e sicurezza",
      icon: Settings,
      href: "#"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Torna al Sito
              </Button>
            </Link>
            <div className="h-6 w-px bg-border"></div>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <h1 className="text-lg font-bold">Dashboard Admin</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="secondary">
              {user.name}
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Benvenuto, {user.name.split(" ")[0]}</h2>
            <p className="text-muted-foreground">
              Dashboard di controllo e monitoraggio Ygreen.tech
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {dashboardStats.map((stat, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <stat.icon className={`w-5 h-5 ${stat.color}`} />
                    <Badge variant="outline" className="text-xs">
                      {stat.trend}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {stat.title}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4">Azioni Rapide</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <CardTitle>Sistema di Monitoraggio AI</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-primary/5 rounded-lg">
                  <Activity className="w-5 h-5 text-primary mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Tutti i sistemi operativi</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Centrali monitorate 24/7 - Dati in tempo reale da Supabase
                    </p>
                  </div>
                  <Badge variant="secondary">Live</Badge>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4 pt-4">
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-primary">24/7</p>
                    <p className="text-sm text-muted-foreground mt-1">Monitoraggio Attivo</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-secondary">{stats.activePlants}</p>
                    <p className="text-sm text-muted-foreground mt-1">Centrali Online</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-accent">{stats.averageEfficiency.toFixed(1)}%</p>
                    <p className="text-sm text-muted-foreground mt-1">Efficienza Media</p>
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
                  <p className="text-sm font-medium">✅ Supabase Connesso</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Autenticazione Google OAuth attiva e database in tempo reale. Tutti i dati sono sincronizzati con Supabase PostgreSQL.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
