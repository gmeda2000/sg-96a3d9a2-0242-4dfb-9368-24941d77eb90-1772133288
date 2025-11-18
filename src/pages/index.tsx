import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets, Zap, Leaf, TrendingUp, Award, MapPin } from "lucide-react";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { StatCounter } from "@/components/StatCounter";
import { motion } from "framer-motion";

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
              <h1 className="text-xl font-bold">Ygreen Brand</h1>
              <p className="text-xs text-muted-foreground">Losetta Srl - Torino</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#produzione" className="text-sm font-medium hover:text-primary transition-colors">Produzione</a>
            <a href="#sostenibilita" className="text-sm font-medium hover:text-primary transition-colors">Sostenibilità</a>
            <a href="#chi-siamo" className="text-sm font-medium hover:text-primary transition-colors">Chi Siamo</a>
            <a href="#contatti" className="text-sm font-medium hover:text-primary transition-colors">Contatti</a>
            <ThemeSwitch />
          </nav>
          <div className="md:hidden">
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
                Energia Pulita dal 1923
              </Badge>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
                L'Energia dell'Acqua
                <span className="block text-primary mt-2">per un Futuro Sostenibile</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Da oltre un secolo produciamo energia idroelettrica pulita nel cuore del Piemonte, contribuendo alla transizione energetica del territorio.
              </p>
              <div className="flex flex-wrap gap-4 justify-center pt-4">
                <Button size="lg" className="gap-2">
                  <Zap className="w-4 h-4" />
                  Scopri di Più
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
                  Dal 1923
                </Badge>
                <h3 className="text-3xl md:text-4xl font-bold mb-4">Un Secolo di Energia Pulita</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Dal 1923 ad oggi, le nostre centrali idroelettriche hanno prodotto energia pulita e rinnovabile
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
                        Il contatore aumenta in tempo reale ogni ora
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
                        <p className="text-2xl font-bold text-accent">100%</p>
                        <p className="text-sm text-muted-foreground mt-1">energia rinnovabile</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        <section id="sostenibilita" className="py-20">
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
                  description: "La nostra produzione non genera CO₂, contribuendo alla lotta contro il cambiamento climatico",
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

        <section id="chi-siamo" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div 
                className="text-center mb-12"
                {...fadeInUp}
              >
                <h3 className="text-3xl md:text-4xl font-bold mb-4">Chi Siamo</h3>
                <p className="text-muted-foreground">
                  Una storia di innovazione e sostenibilità nel cuore del Piemonte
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
                    <strong className="text-foreground">Losetta Energia</strong> opera nel settore dell'energia idroelettrica dal 1923. Con sede a Robassomero, nel cuore della provincia di Torino, siamo un punto di riferimento per la produzione di energia pulita nel territorio piemontese.
                  </p>
                  <p className="text-muted-foreground">
                    Le nostre centrali idroelettriche rappresentano un perfetto equilibrio tra tradizione e innovazione tecnologica. Grazie a continui investimenti in modernizzazione e manutenzione, garantiamo efficienza operativa e massimo rispetto per l'ambiente.
                  </p>
                  <p className="text-muted-foreground">
                    Crediamo fermamente nel ruolo dell'energia idroelettrica come pilastro della transizione energetica, offrendo al territorio una fonte di energia affidabile, sostenibile e completamente rinnovabile.
                  </p>
                </motion.div>
                <motion.div 
                  className="relative h-[400px] rounded-xl overflow-hidden"
                  variants={fadeInUp}
                >
                  <img 
                    src="https://images.unsplash.com/photo-1473773508845-188df298d2d1?q=80&w=2074" 
                    alt="Torrente di montagna che alimenta le centrali"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        <section id="contatti" className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="max-w-3xl mx-auto text-center space-y-6"
              {...fadeInUp}
            >
              <h3 className="text-3xl md:text-4xl font-bold">Entra in Contatto</h3>
              <p className="text-muted-foreground">
                Per informazioni sulla nostra attività o per richieste di collaborazione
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
                      <p className="text-sm text-muted-foreground">Produzione Energia Idroelettrica</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Dal</p>
                      <p className="text-sm text-muted-foreground">1923 - Oltre 100 anni di energia pulita</p>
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
                  <p className="font-bold">Ygreen Brand</p>
                  <p className="text-xs text-muted-foreground">di Losetta Srl</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Energia pulita e rinnovabile dal 1923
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
              © 2025 Ygreen Brand - Losetta Srl. Tutti i diritti riservati.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
