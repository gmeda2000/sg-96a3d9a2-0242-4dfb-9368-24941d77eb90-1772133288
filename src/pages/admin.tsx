
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { getStoredUser, type User } from "@/lib/auth";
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
  ArrowLeft
} from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    const currentUser = getStoredUser();
    
    if (!currentUser) {
      router.push("/");
    } else {
      setUser(currentUser);
    }
  }, [router]);

  if (!mounted || !user) {
    return null;
  }

  const stats = [
    {
      title: "Produzione Attuale",
      value: "2.8 MW",
      icon: Zap,
      trend: "+5.2%",
      color: "text-primary"
    },
    {
      title: "Efficienza Sistema",
      value: "98.7%",
      icon: TrendingUp,
      trend: "+1.3%",
      color: "text-secondary"
    },
    {
      title: "Uptime",
      value: "99.9%",
      icon: Activity,
      trend: "Stabile",
      color: "text-accent"
    },
    {
      title: "Alert Attivi",
      value: "0",
      icon: AlertCircle,
      trend: "Nessuno",
      color: "text-muted-foreground"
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
            {stats.map((stat, index) => (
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
                      Centrali monitorate 24/7 - Nessuna anomalia rilevata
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
                    <p className="text-2xl font-bold text-secondary">2</p>
                    <p className="text-sm text-muted-foreground mt-1">Centrali Online</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-accent">98.7%</p>
                    <p className="text-sm text-muted-foreground mt-1">Efficienza Media</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-muted/30">
            <CardContent className="p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Nota di Sviluppo</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Questa è una dashboard amministrativa demo. L'autenticazione Google reale può essere integrata connettendo Firebase o Supabase nelle impostazioni del progetto. 
                    Attualmente utilizza un sistema di autenticazione mock per scopi di sviluppo.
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
