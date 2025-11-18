import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets, Zap, Leaf, TrendingUp, Award, MapPin } from "lucide-react";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { StatCounter } from "@/components/StatCounter";
import { ImageGallery } from "@/components/ImageGallery";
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

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
              <Droplets className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Losetta Energia</h1>
              <p className="text-xs text-muted-foreground">Robassomero, Torino</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#centrali" className="text-sm font-medium hover:text-primary transition-colors">Le Nostre Centrali</a>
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
                Energia Pulita dal 1929
              </Badge>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
                L'Energia dell'Acqua
                <span className="block text-primary mt-2">per un Futuro Sostenibile</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Da quasi un secolo produciamo energia idroelettrica pulita nel cuore del Piemonte, contribuendo alla transizione energetica del territorio.
              </p>
              <div className="flex flex-wrap gap-4 justify-center pt-4">
                <Button size="lg" className="gap-2">
                  <Zap className="w-4 h-4" />
                  Scopri le Nostre Centrali
                </Button>
                <Button size="lg" variant="outline">
                  Contattaci
                </Button>
              </div>
            </motion.div>
          </div>
        </motion.section>

        <section className="py-16 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
          <div className="container mx-auto px-4">
            <motion.div 
              className="max-w-5xl mx-auto"
              {...fadeInUp}
            >
              <div className="text-center mb-8">
                <Badge variant="outline" className="mb-4">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Dal 1929
                </Badge>
                <h3 className="text-3xl md:text-4xl font-bold mb-4">Un Secolo di Energia Pulita</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Dal 1929 ad oggi, le nostre centrali hanno prodotto oltre 240 gigawattora di energia pulita e rinnovabile
                </p>
              </div>
              
              <Card className="overflow-hidden border-2">
                <CardContent className="p-8 md:p-12">
                  <div className="flex flex-col items-center justify-center space-y-6">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-2">Energia totale prodotta dal 1929</p>
                      <div className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        <StatCounter end={240} duration={3000} /> GWh
                      </div>
                      <p className="text-xs text-muted-foreground mt-4 italic">
                        240.000.000 kWh di energia rinnovabile
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-8 pt-8 border-t">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Zap className="w-6 h-6 text-primary" />
                        </div>
                        <p className="text-2xl font-bold text-primary">96 anni</p>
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

        <section id="centrali" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-12"
              {...fadeInUp}
            >
              <h3 className="text-3xl md:text-4xl font-bold mb-4">Le Nostre Centrali Idroelettriche</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Due impianti di piccola scala che sfruttano la forza dell'acqua per generare energia pulita e rinnovabile
              </p>
            </motion.div>

            <motion.div 
              className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto"
              variants={staggerContainer}
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true }}
            >
              <motion.div variants={fadeInUp}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 relative overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1621958443271-27d3fdf84c3b?q=80&w=2070" 
                      alt="Centrale Idroelettrica di piccola scala"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xl font-bold mb-1">Centrale Losetta Nord</h4>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          Robassomero
                        </div>
                      </div>
                      <Badge variant="secondary">Operativa</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div>
                        <p className="text-2xl font-bold text-primary">2.5 MW</p>
                        <p className="text-xs text-muted-foreground">Potenza installata</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-secondary">~6 GWh</p>
                        <p className="text-xs text-muted-foreground">Produzione annua</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground pt-2">
                      Impianto di piccola scala che utilizza le acque del torrente locale, con turbine ad alta efficienza e sistemi di monitoraggio automatizzati.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-video bg-gradient-to-br from-secondary/20 to-primary/20 relative overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1548332916-08c58bd1bda1?q=80&w=2070" 
                      alt="Piccola centrale idroelettrica con condotte"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-xl font-bold mb-1">Centrale Losetta Sud</h4>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          Robassomero
                        </div>
                      </div>
                      <Badge variant="secondary">Operativa</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div>
                        <p className="text-2xl font-bold text-primary">1.8 MW</p>
                        <p className="text-xs text-muted-foreground">Potenza installata</p>
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-secondary">~4.5 GWh</p>
                        <p className="text-xs text-muted-foreground">Produzione annua</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground pt-2">
                      Centrale storica completamente rinnovata, combina tradizione e innovazione per una produzione sostenibile e affidabile.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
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

            <motion.div 
              className="mt-16 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-8 md:p-12"
              {...fadeInUp}
            >
              <div className="grid md:grid-cols-3 gap-8 text-center">
                <div>
                  <p className="text-4xl md:text-5xl font-bold text-primary mb-2">
                    <StatCounter end={10.5} decimals={1} suffix=" GWh" />
                  </p>
                  <p className="text-sm text-muted-foreground">Energia prodotta annualmente</p>
                </div>
                <div>
                  <p className="text-4xl md:text-5xl font-bold text-secondary mb-2">
                    ~<StatCounter end={3000} />
                  </p>
                  <p className="text-sm text-muted-foreground">Famiglie alimentate</p>
                </div>
                <div>
                  <p className="text-4xl md:text-5xl font-bold text-accent mb-2">
                    ~<StatCounter end={5000} suffix="t" />
                  </p>
                  <p className="text-sm text-muted-foreground">CO₂ evitata all'anno</p>
                </div>
              </div>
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
                className="grid md:grid-cols-2 gap-8 items-center mb-12"
                variants={staggerContainer}
                initial="initial"
                whileInView="whileInView"
                viewport={{ once: true }}
              >
                <motion.div className="space-y-4" variants={fadeInUp}>
                  <p className="text-muted-foreground">
                    <strong className="text-foreground">Losetta Energia</strong> opera nel settore dell'energia idroelettrica dal 1929, quando fu costruita la prima delle nostre centrali. Con sede a Robassomero, nel cuore della provincia di Torino, siamo un punto di riferimento per la produzione di energia pulita nel territorio piemontese.
                  </p>
                  <p className="text-muted-foreground">
                    Le nostre due centrali idroelettriche di piccola scala rappresentano un perfetto equilibrio tra tradizione e innovazione tecnologica. Grazie a continui investimenti in modernizzazione e manutenzione, garantiamo efficienza operativa e massimo rispetto per l'ambiente.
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

              <motion.div className="mt-12" {...fadeInUp}>
                <h4 className="text-2xl font-bold mb-6 text-center">Le Nostre Strutture</h4>
                <ImageGallery
                  images={[
                    {
                      src: "https://images.unsplash.com/photo-1621958443271-27d3fdf84c3b?q=80&w=2070",
                      alt: "Vista di piccola centrale idroelettrica con turbine Francis",
                      title: "Centrale Losetta Nord"
                    },
                    {
                      src: "https://images.unsplash.com/photo-1548332916-08c58bd1bda1?q=80&w=2070",
                      alt: "Condotte forzate di piccola centrale idroelettrica",
                      title: "Sistema di Condotte"
                    },
                    {
                      src: "https://images.unsplash.com/photo-1473773508845-188df298d2d1?q=80&w=2074",
                      alt: "Torrente di montagna naturale",
                      title: "Il Nostro Torrente"
                    },
                    {
                      src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?q=80&w=2074",
                      alt: "Paesaggio montano piemontese con boschi",
                      title: "Il Territorio Circostante"
                    },
                    {
                      src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=2071",
                      alt: "Foresta e natura intorno alle centrali",
                      title: "Natura Preservata"
                    },
                    {
                      src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2070",
                      alt: "Alba sulle montagne piemontesi",
                      title: "Il Piemonte"
                    }
                  ]}
                />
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
                      <p className="text-sm text-muted-foreground">Produzione Energia Idroelettrica Mini-Hydro</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">Capacità Totale</p>
                      <p className="text-sm text-muted-foreground">4.3 MW - Produzione annua ~10.5 GWh</p>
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
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Droplets className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <p className="font-bold">Losetta Energia</p>
                <p className="text-xs text-muted-foreground">Energia pulita dal 1929</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 Losetta Energia. Tutti i diritti riservati.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
