import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets, Zap, Leaf, TrendingUp, Award, MapPin } from "lucide-react";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { StatCounter } from "@/components/StatCounter";
import { motion } from "framer-motion";
import { LoginButton } from "@/components/LoginButton";

export default function HomePage() {
  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5 }
  };

  const staggerContainer = {
    initial: {},
    whileInView: { transition: { staggerChildren: 0.1 } },
    viewport: { once: true }
  };

  // Calculate hours since 1923
  const calculateTotalProduction = () => {
    const foundingDate = new Date("1923-01-01");
    const now = new Date();
    const hoursSince1923 = Math.floor((now.getTime() - foundingDate.getTime()) / (1000 * 60 * 60));
    
    // Base production: 240 GWh
    // Annual average: ~2.5 GWh/year
    // Hourly increase: 2.5 GWh / 8760 hours ≈ 0.000285 GWh/hour
    const hourlyIncrease = 2.5 / 8760;
    const additionalProduction = hoursSince1923 * hourlyIncrease;
    
    return 240 + additionalProduction;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Droplets className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Ygreen.tech</h1>
              <p className="text-xs text-muted-foreground">Losetta Srl - Torino</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#produzione" className="text-sm font-medium hover:text-primary transition-colors">Produzione</a>
            <a href="#tecnologia" className="text-sm font-medium hover:text-primary transition-colors">Tecnologia</a>
            <a href="#sostenibilita" className="text-sm font-medium hover:text-primary transition-colors">Sostenibilità</a>
            <a href="#chi-siamo" className="text-sm font-medium hover:text-primary transition-colors">Chi Siamo</a>
            <a href="#contatti" className="text-sm font-medium hover:text-primary transition-colors">Contatti</a>
            <LoginButton />
            <ThemeSwitch />
          </nav>
          <div className="md:hidden flex items-center gap-2">
            <LoginButton />
            <ThemeSwitch />
          </div>
        </div>
      </header>

      <main>
        <motion.section 
          className="relative py-24 md:py-32 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="absolute inset-0 bg-[url('/Screenshot_2025-11-18_alle_18.37.24.png')] bg-cover bg-center grayscale opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/30 to-background"></div>
          <div className="container mx-auto px-4 relative z-10">
            <motion.div 
              className="max-w-3xl mx-auto text-center space-y-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <Badge variant="secondary" className="mb-4">
                <Leaf className="w-3 h-3 mr-1" />
                Dal 1923 al Futuro dell'Energia
              </Badge>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
                Storia e Tecnologia
                <span className="block text-primary mt-2">per l'Energia del Futuro</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Un secolo di esperienza incontra l'innovazione: ottimizziamo i flussi energetici, miglioriamo la produttività e monitoriamo le performance 24/7 con sistemi AI avanzati.
              </p>
              <div className="flex flex-wrap gap-4 justify-center pt-4">
                <Button size="lg" className="gap-2">
                  <Zap className="w-4 h-4" />
                  Scopri la Tecnologia
                </Button>
                <Button size="lg" variant="outline">
                  Contattaci
                </Button>
              </div>
            </motion.div>
          </div>
        </motion.section>

        <section id="produzione" className="py-16 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
          <div className="container mx-auto px-4">
            <motion.div 
              className="max-w-5xl mx-auto"
              {...fadeInUp}
            >
              <div className="text-center mb-8">
                <Badge variant="outline" className="mb-4">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Performance in Tempo Reale
                </Badge>
                <h3 className="text-3xl md:text-4xl font-bold mb-4">Un Secolo di Energia Pulita</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Dal 1923 ad oggi, le nostre centrali producono energia pulita monitorata e ottimizzata con tecnologie di ultima generazione
                </p>
              </div>
              
              <Card className="overflow-hidden border-2">
                <CardContent className="p-8 md:p-12">
                  <div className="flex flex-col items-center justify-center space-y-6">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-2">Energia totale prodotta dal 1923</p>
                      <div className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        <StatCounter end={calculateTotalProduction()} duration={3000} decimals={3} /> GWh
                      </div>
                      <p className="text-xs text-muted-foreground mt-4 italic">
                        Monitoraggio in tempo reale - Il contatore si aggiorna ogni ora
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-8 pt-8 border-t">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Zap className="w-6 h-6 text-primary" />
                        </div>
                        <p className="text-2xl font-bold text-primary">102 anni</p>
                        <p className="text-sm text-muted-foreground mt-1">di operatività continua</p>
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Leaf className="w-6 h-6 text-secondary" />
                        </div>
                        <p className="text-2xl font-bold text-secondary">~120.000t</p>
                        <p className="text-sm text-muted-foreground mt-1">CO₂ evitata totale</p>
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Award className="w-6 h-6 text-accent" />
                        </div>
                        <p className="text-2xl font-bold text-accent">99.8%</p>
                        <p className="text-sm text-muted-foreground mt-1">efficienza operativa</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        <section id="tecnologia" className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-12"
              {...fadeInUp}
            >
              <Badge variant="outline" className="mb-4">
                <Zap className="w-3 h-3 mr-1" />
                Innovazione & AI
              </Badge>
              <h3 className="text-3xl md:text-4xl font-bold mb-4">Tecnologia al Servizio dell'Efficienza</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Sistemi avanzati di monitoraggio, ottimizzazione e analisi predittiva per massimizzare le performance
              </p>
            </motion.div>

            <motion.div 
              className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
              variants={staggerContainer}
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true }}
            >
              {[
                {
                  icon: Zap,
                  title: "Monitoraggio 24/7",
                  description: "Sistema di controllo continuo con AI predittiva per anticipare anomalie e ottimizzare la produzione in tempo reale",
                  color: "primary"
                },
                {
                  icon: TrendingUp,
                  title: "Ottimizzazione Flussi",
                  description: "Algoritmi avanzati analizzano e regolano automaticamente i flussi idrici per massimizzare l'efficienza energetica",
                  color: "secondary"
                },
                {
                  icon: Award,
                  title: "Dashboard Analytics",
                  description: "Piattaforma di analisi dati con machine learning per insights operativi e decisioni data-driven",
                  color: "accent"
                }
              ].map((item, index) => (
                <motion.div key={index} variants={fadeInUp}>
                  <Card className="h-full hover:shadow-lg transition-shadow">
                    <CardContent className="p-6 text-center space-y-3">
                      <div className={`w-14 h-14 bg-${item.color}/10 rounded-full flex items-center justify-center mx-auto`}>
                        <item.icon className={`w-7 h-7 text-${item.color}`} />
                      </div>
                      <h4 className="font-bold text-lg">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            <motion.div 
              className="mt-12 max-w-3xl mx-auto"
              {...fadeInUp}
            >
              <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
                <CardContent className="p-8">
                  <h4 className="font-bold text-xl mb-4 text-center">Produttività Ottimizzata con AI</h4>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                        <p className="text-sm text-muted-foreground">
                          <strong className="text-foreground">Manutenzione predittiva</strong> basata su AI per ridurre i fermi impianto
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                        <p className="text-sm text-muted-foreground">
                          <strong className="text-foreground">Analisi meteo avanzata</strong> per previsioni di produzione accurate
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-secondary rounded-full mt-2"></div>
                        <p className="text-sm text-muted-foreground">
                          <strong className="text-foreground">Controllo remoto</strong> e gestione centralizzata degli impianti
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-secondary rounded-full mt-2"></div>
                        <p className="text-sm text-muted-foreground">
                          <strong className="text-foreground">Report automatizzati</strong> con KPI e insights operativi in tempo reale
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        <section id="sostenibilita" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-12"
              {...fadeInUp}
            >
              <Badge variant="outline" className="mb-4">
                <Leaf className="w-3 h-3 mr-1" />
                Impatto Ambientale
              </Badge>
              <h3 className="text-3xl md:text-4xl font-bold mb-4">Il Nostro Impegno per l'Ambiente</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Energia pulita e rinnovabile al 100%, senza emissioni di CO₂
              </p>
            </motion.div>

            <motion.div 
              className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
              variants={staggerContainer}
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true }}
            >
              {[
                {
                  icon: Droplets,
                  title: "Risorsa Rinnovabile",
                  description: "L'acqua è una fonte inesauribile che utilizziamo con massimo rispetto dell'ecosistema fluviale",
                  color: "primary"
                },
                {
                  icon: Leaf,
                  title: "Zero Emissioni",
                  description: "La nostra produzione non genera CO₂, contribuendo attivamente alla lotta contro il cambiamento climatico",
                  color: "secondary"
                },
                {
                  icon: Award,
                  title: "Certificazioni",
                  description: "Conformità agli standard ambientali europei e certificazioni di qualità energetica",
                  color: "accent"
                }
              ].map((item, index) => (
                <motion.div key={index} variants={fadeInUp}>
                  <Card>
                    <CardContent className="p-6 text-center space-y-3">
                      <div className={`w-14 h-14 bg-${item.color}/10 rounded-full flex items-center justify-center mx-auto`}>
                        <item.icon className={`w-7 h-7 text-${item.color}`} />
                      </div>
                      <h4 className="font-bold text-lg">{item.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        <section id="chi-siamo" className="py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div 
                className="text-center mb-12"
                {...fadeInUp}
              >
                <h3 className="text-3xl md:text-4xl font-bold mb-4">Chi Siamo</h3>
                <p className="text-muted-foreground">
                  Un secolo di storia incontra la tecnologia del futuro
                </p>
              </motion.div>

              <motion.div 
                className="grid md:grid-cols-2 gap-8 items-center"
                variants={staggerContainer}
                initial="initial"
                whileInView="whileInView"
                viewport={{ once: true }}
              >
                <motion.div className="space-y-4" variants={fadeInUp}>
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">Ygreen.tech</strong> rappresenta l'evoluzione di Losetta Energia, attiva dal 1923 nella produzione di energia idroelettrica. Con sede a Robassomero, Torino, siamo pionieri nell'integrazione tra esperienza centenaria e innovazione tecnologica.
                  </p>
                  <p className="text-muted-foreground">
                    Le nostre centrali sono state modernizzate con sistemi di <strong className="text-foreground">monitoraggio AI</strong>, controllo remoto e analytics avanzati. Ottimizziamo i flussi energetici in tempo reale, miglioriamo costantemente la produttività e garantiamo efficienza operativa 24/7 grazie a tecnologie predittive.
                  </p>
                  <p className="text-muted-foreground">
                    Siamo storia, ma soprattutto futuro: crediamo nell'energia idroelettrica potenziata dall'intelligenza artificiale come pilastro della transizione energetica, offrendo al territorio energia <strong className="text-foreground">affidabile, sostenibile e smart</strong>.
                  </p>
                </motion.div>
                <motion.div 
                  className="relative h-[400px] rounded-xl overflow-hidden"
                  variants={fadeInUp}
                >
                  <img 
                    src="/Screenshot_2025-11-18_alle_18.56.32.png"
                    alt="Ygreen.tech - Centrale idroelettrica"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        <section id="contatti" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              className="max-w-3xl mx-auto text-center space-y-6"
              {...fadeInUp}
            >
              <h3 className="text-3xl md:text-4xl font-bold">Entra in Contatto</h3>
              <p className="text-muted-foreground">
                Per informazioni sulla nostra tecnologia o per richieste di collaborazione
              </p>
              <Card className="text-left">
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Sede Legale</p>
                      <p className="text-sm text-muted-foreground">Robassomero, Torino</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Zap className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Settore</p>
                      <p className="text-sm text-muted-foreground">Produzione Energia Idroelettrica + Tech AI</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Dal</p>
                      <p className="text-sm text-muted-foreground">1923 - Storia e Tecnologia per il Futuro</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="border-t bg-muted/50 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Droplets className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-bold">Ygreen.tech</p>
                  <p className="text-xs text-muted-foreground">Storia e Tecnologia per il Futuro</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Energia pulita dal 1923, ottimizzata con AI e monitoraggio 24/7
              </p>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Informazioni Legali</h4>
              <div className="text-sm text-muted-foreground space-y-1">
                <p><strong>Losetta Srl</strong></p>
                <p>Partita IVA / Codice Fiscale: 11242890017</p>
                <p>Numero REA: TO - 1198293</p>
                <p>Sede: Corso Re Umberto 7, 10121 Torino (TO)</p>
              </div>
            </div>
          </div>
          
          <div className="border-t mt-8 pt-8 text-center">
            <p className="text-sm text-muted-foreground">
              © 2025 Ygreen.tech - Losetta Srl. Tutti i diritti riservati.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
