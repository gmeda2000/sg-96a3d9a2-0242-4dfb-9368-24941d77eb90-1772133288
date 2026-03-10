import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Activity, Wifi, WifiOff, RefreshCw, Clock, Zap, Droplets, AlertTriangle } from "lucide-react";

type PowerPlant = {
  id: string;
  name: string;
  last_seen_at?: string | null;
};

type ScadaReading = {
  id: string;
  plant_id: string;
  recorded_at: string;
  kw_day: number | null;
  kw_month: number | null;
  kw_total: number | null;
  p_attiva_kw: number | null;
  p_reattiva_kva: number | null;
  volt_f1: number | null;
  volt_f2: number | null;
  volt_f3: number | null;
  amp_f1: number | null;
  amp_f2: number | null;
  amp_f3: number | null;
  cosphi: number | null;
  livello_m: number | null;
  setpoint_m: number | null;
  pres_cond_m: number | null;
  rpm: number | null;
  servizio_automatico: boolean | null;
  arresto_emergenza: boolean | null;
  arresto_lento: boolean | null;
  agent_version: string | null;
};

const NO_DATA_THRESHOLD_MINUTES = 30;

function minutesAgo(isoDate: string | null | undefined): number | null {
  if (!isoDate) return null;
  return Math.floor((Date.now() - new Date(isoDate).getTime()) / 60000);
}

function StatusLed({ lastSeen }: { lastSeen: string | null | undefined }) {
  const mins = minutesAgo(lastSeen);
  if (mins === null) {
    return <span className="inline-block w-3 h-3 rounded-full bg-gray-400" title="Mai ricevuto dati" />;
  }
  if (mins <= NO_DATA_THRESHOLD_MINUTES) {
    return <span className="inline-block w-3 h-3 rounded-full bg-green-500 animate-pulse" title={`${mins} min fa`} />;
  }
  return <span className="inline-block w-3 h-3 rounded-full bg-red-500" title={`${mins} min fa`} />;
}

function fmt(v: number | null, decimals = 1): string {
  if (v === null || v === undefined) return "—";
  return v.toFixed(decimals);
}

export function ScadaMonitor() {
  const [plants, setPlants] = useState<PowerPlant[]>([]);
  const [selectedPlant, setSelectedPlant] = useState<string>("all");
  const [latestReadings, setLatestReadings] = useState<Record<string, ScadaReading>>({});
  const [historyReadings, setHistoryReadings] = useState<ScadaReading[]>([]);
  const [chartData, setChartData] = useState<{ time: string; kw: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPlants = useCallback(async () => {
    try {
      const data = await (supabase as any)
        .from("power_plants")
        .select("id, name, last_seen_at")
        .order("name");
      if (!data.error) {
        setPlants(data.data || []);
      }
    } catch (err) {
      console.error("Error loading plants:", err);
    }
  }, []);

  const loadLatestReadings = useCallback(async (plantIds: string[]) => {
    if (plantIds.length === 0) return;
    try {
      const map: Record<string, ScadaReading> = {};
      for (const pid of plantIds) {
        const { data, error } = await (supabase as any)
          .from("scada_readings")
          .select("*")
          .eq("plant_id", pid)
          .order("recorded_at", { ascending: false })
          .limit(1);
        if (!error && data && data.length > 0) {
          map[pid] = data[0];
        }
      }
      setLatestReadings(map);
    } catch (err) {
      console.error("Error loading latest readings:", err);
    }
  }, []);

  const loadHistory = useCallback(async (plantId: string) => {
    try {
      let query = (supabase as any)
        .from("scada_readings")
        .select("*")
        .order("recorded_at", { ascending: false })
        .limit(20);

      if (plantId !== "all") {
        query = query.eq("plant_id", plantId);
      }

      const { data, error } = await query;
      if (!error) {
        setHistoryReadings(data || []);
      }
    } catch (err) {
      console.error("Error loading history:", err);
    }
  }, []);

  const loadChart = useCallback(async (plantId: string) => {
    try {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      let query = (supabase as any)
        .from("scada_readings")
        .select("recorded_at, p_attiva_kw")
        .gte("recorded_at", since)
        .order("recorded_at", { ascending: true });

      if (plantId !== "all") {
        query = query.eq("plant_id", plantId);
      }

      const { data, error } = await query;
      if (!error && data) {
        setChartData(
          data
            .filter((d: any) => d.p_attiva_kw !== null)
            .map((d: any) => ({
              time: new Date(d.recorded_at).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }),
              kw: d.p_attiva_kw,
            }))
        );
      }
    } catch (err) {
      console.error("Error loading chart:", err);
    }
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadPlants();
    } finally {
      setRefreshing(false);
    }
  }, [loadPlants]);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadPlants();
      setLoading(false);
    };
    init();
  }, [loadPlants]);

  useEffect(() => {
    if (plants.length > 0) {
      const ids = plants.map(p => p.id);
      loadLatestReadings(ids);
    }
  }, [plants, loadLatestReadings]);

  useEffect(() => {
    loadHistory(selectedPlant);
    loadChart(selectedPlant);
  }, [selectedPlant, loadHistory, loadChart]);

  const maxKw = chartData.length > 0 ? Math.max(...chartData.map(d => d.kw), 1) : 1;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Activity className="w-6 h-6 animate-spin text-muted-foreground mr-2" />
        <span className="text-muted-foreground">Caricamento dati SCADA...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Monitoraggio SCADA
          </h3>
          <p className="text-sm text-muted-foreground">
            Letture in tempo reale dall'agente HydroWatch
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={refresh} disabled={refreshing} className="gap-2">
          <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
          Aggiorna
        </Button>
      </div>

      {/* Plant status cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {plants.map(plant => {
          const reading = latestReadings[plant.id];
          const lastSeen = plant.last_seen_at;
          const mins = minutesAgo(lastSeen);
          const isOnline = mins !== null && mins <= NO_DATA_THRESHOLD_MINUTES;

          return (
            <Card
              key={plant.id}
              className={`cursor-pointer transition-all hover:shadow-md ${selectedPlant === plant.id ? "ring-2 ring-primary" : ""}`}
              onClick={() => setSelectedPlant(plant.id)}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <StatusLed lastSeen={lastSeen} />
                    {plant.name}
                  </span>
                  {isOnline ? (
                    <Badge variant="default" className="bg-green-600 text-xs">
                      <Wifi className="w-3 h-3 mr-1" /> Online
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="text-xs">
                      <WifiOff className="w-3 h-3 mr-1" /> {mins === null ? "Mai" : "Offline"}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {reading ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-yellow-500" />
                        <span className="font-medium">{fmt(reading.p_attiva_kw)} kW</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Droplets className="w-3 h-3 text-blue-500" />
                        <span>{fmt(reading.livello_m)} m</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {mins !== null ? `${mins} min fa` : "—"}
                      {reading.agent_version && (
                        <span className="ml-auto opacity-60">v{reading.agent_version}</span>
                      )}
                    </div>
                    {reading.arresto_emergenza && (
                      <div className="flex items-center gap-1 text-xs text-red-600 font-medium">
                        <AlertTriangle className="w-3 h-3" />
                        ARRESTO EMERGENZA
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Nessuna lettura disponibile</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* kW Chart - Last 24h */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="w-4 h-4" />
              Potenza Attiva (kW) — Ultime 24 ore
            </CardTitle>
            <Select value={selectedPlant} onValueChange={setSelectedPlant}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Seleziona impianto" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tutti gli impianti</SelectItem>
                {plants.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground text-sm">
              Nessuna lettura nelle ultime 24 ore.
            </p>
          ) : (
            <div className="space-y-1">
              {chartData.slice(-40).map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-12 shrink-0">{item.time}</span>
                  <div className="flex-1 h-6 bg-muted rounded overflow-hidden">
                    <div
                      className="h-full bg-primary/80 transition-all"
                      style={{ width: `${(item.kw / maxKw) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium w-16 text-right shrink-0">
                    {item.kw.toFixed(1)} kW
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* History table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Ultime 20 letture SCADA</CardTitle>
        </CardHeader>
        <CardContent>
          {historyReadings.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              Nessuna lettura disponibile.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2 pr-3 font-medium">Orario</th>
                    <th className="text-right py-2 pr-3 font-medium">kW att.</th>
                    <th className="text-right py-2 pr-3 font-medium">kVAr</th>
                    <th className="text-right py-2 pr-3 font-medium">V F1/F2/F3</th>
                    <th className="text-right py-2 pr-3 font-medium">A F1/F2/F3</th>
                    <th className="text-right py-2 pr-3 font-medium">cosφ</th>
                    <th className="text-right py-2 pr-3 font-medium">Livello</th>
                    <th className="text-right py-2 pr-3 font-medium">Pres.</th>
                    <th className="text-right py-2 pr-3 font-medium">kWh giorno</th>
                    <th className="text-left py-2 font-medium">Stato</th>
                  </tr>
                </thead>
                <tbody>
                  {historyReadings.map(r => (
                    <tr key={r.id} className="border-b hover:bg-muted/30">
                      <td className="py-1.5 pr-3 whitespace-nowrap">
                        {new Date(r.recorded_at).toLocaleString("it-IT", {
                          month: "2-digit",
                          day: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-1.5 pr-3 text-right font-medium">{fmt(r.p_attiva_kw)}</td>
                      <td className="py-1.5 pr-3 text-right">{fmt(r.p_reattiva_kva)}</td>
                      <td className="py-1.5 pr-3 text-right whitespace-nowrap">
                        {fmt(r.volt_f1, 0)}/{fmt(r.volt_f2, 0)}/{fmt(r.volt_f3, 0)}
                      </td>
                      <td className="py-1.5 pr-3 text-right whitespace-nowrap">
                        {fmt(r.amp_f1, 0)}/{fmt(r.amp_f2, 0)}/{fmt(r.amp_f3, 0)}
                      </td>
                      <td className="py-1.5 pr-3 text-right">{fmt(r.cosphi, 2)}</td>
                      <td className="py-1.5 pr-3 text-right">{fmt(r.livello_m, 2)} m</td>
                      <td className="py-1.5 pr-3 text-right">{fmt(r.pres_cond_m, 2)}</td>
                      <td className="py-1.5 pr-3 text-right">{fmt(r.kw_day, 0)}</td>
                      <td className="py-1.5">
                        <div className="flex flex-wrap gap-1">
                          {r.servizio_automatico && (
                            <Badge variant="default" className="text-xs bg-blue-600 px-1 py-0">Auto</Badge>
                          )}
                          {r.arresto_emergenza && (
                            <Badge variant="destructive" className="text-xs px-1 py-0">Emerg.</Badge>
                          )}
                          {r.arresto_lento && (
                            <Badge variant="secondary" className="text-xs px-1 py-0">Lento</Badge>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
