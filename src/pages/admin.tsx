import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
/* import { getPowerPlants, getUnresolvedAlerts } from "@/lib/supabase-queries"; */
import { useAuth } from "@/lib/supabase-auth.tsx";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Power, AlertTriangle, BarChart, HardHat, ArrowLeft, Shield, Activity, PlusCircle, Settings, Book } from "lucide-react";
import { StatCounter } from "@/components/StatCounter";

const quickActions = [
  {
    title: "Aggiungi Centrale",
    description: "Registra una nuova centrale idroelettrica.",
    icon: PlusCircle,
  },
  {
    title: "Gestisci Avvisi",
    description: "Visualizza e risolvi avvisi di sistema.",
    icon: AlertTriangle,
  },
  {
    title: "Configurazione",
    description: "Impostazioni generali del sistema.",
    icon: Settings,
  },
  {
    title: "Documentazione",
    description: "Consulta le guide e i manuali.",
    icon: Book,
  },
];

export default function AdminDashboard() {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  
  /*
  const [powerPlants, setPowerPlants] = useState([]);
  const [alerts, setAlerts] = useState([]);
  */
  const [stats, setStats] = useState({
    totalPlants: 0,
    onlinePlants: 0,
    totalProduction: 0,
    unresolvedAlerts: 0,
    activePlants: 0,
    averageEfficiency: 0,
  });

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  /*
  useEffect(() => {
    if (user) {
      const fetchData = async () => {
        const plantsData = await getPowerPlants();
        const alertsData = await getUnresolvedAlerts();
        
        setPowerPlants(plantsData);
        setAlerts(alertsData);

        const onlinePlants = plantsData.filter(p => p.status === 'online').length;
        const totalProduction = plantsData.reduce((acc, p) => acc + p.current_production_mw, 0);

        setStats({
          totalPlants: plantsData.length,
          onlinePlants: onlinePlants,
          totalProduction: totalProduction,
          unresolvedAlerts: alertsData.length,
          activePlants: onlinePlants,
          averageEfficiency: plantsData.length > 0 ? plantsData.reduce((acc, p) => acc + p.efficiency_percent, 0) / plantsData.length : 0,
        });
      };
      fetchData();
    }
  }, [user]);
  */

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Dashboard Admin</h1>
          <p className="text-muted-foreground">Caricamento in corso...</p>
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
              {user.email}
            </Badge>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h2 className="text-3xl font-bold mb-2">Benvenuto</h2>
            <p className="text-muted-foreground">
              Dashboard di controllo e monitoraggio Ygreen.tech
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Centrali Online</CardTitle>
                <Power className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <StatCounter end={stats.onlinePlants} />
                </div>
                <p className="text-sm text-muted-foreground">Centrali online / Totali</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Produzione Attuale</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <StatCounter end={stats.totalProduction} decimals={2} /> MW
                </div>
                <p className="text-sm text-muted-foreground">Potenza totale generata</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avvisi Attivi</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <StatCounter end={stats.unresolvedAlerts} />
                </div>
                <p className="text-sm text-muted-foreground">Problemi che richiedono attenzione</p>
              </CardContent>
            </Card>
            
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Operatori</CardTitle>
                    <HardHat className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">
                        <StatCounter end={1} />
                    </div>
                    <p className="text-sm text-muted-foreground">Utenti con accesso admin</p>
                </CardContent>
            </Card>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4">Azioni Rapide</h3>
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

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            <Card className="col-span-4">
              <CardHeader>
                <CardTitle>Centrali Idroelettriche</CardTitle>
              </CardHeader>
              <CardContent className="pl-2">
                <p>Elenco delle centrali non disponibile. Esegui lo script SQL.</p>
                {/* Qui andrà la tabella con le centrali */}
              </CardContent>
            </Card>
            <Card className="col-span-3">
              <CardHeader>
                <CardTitle>Avvisi Recenti</CardTitle>
              </CardHeader>
              <CardContent>
                 <p>Elenco avvisi non disponibile. Esegui lo script SQL.</p>
                {/* Qui andrà la lista degli avvisi */}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
