import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Droplets, Zap, Leaf, TrendingUp, Award, MapPin } from "lucide-react";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { StatCounter } from "@/components/StatCounter";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { motion } from "framer-motion";
import { LoginButton } from "@/components/LoginButton";
import { useLanguage } from "@/contexts/LanguageContext";
import { productionService } from "@/services/productionService";
import { useState, useEffect } from "react";

export default function HomePage() {
  const { t } = useLanguage();
  const [totalProduction, setTotalProduction] = useState<number>(240);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProductionData();
  }, []);

  const loadProductionData = async () => {
    try {
      setLoading(true);
      // Use getTodayProduction() to get the sum of today's production only
      const total = await productionService.getTodayProduction();
      setTotalProduction(total);
    } catch (error) {
      console.error("Error loading production data:", error);
      // Fallback to calculated value if database fails
      setTotalProduction(calculateTotalProduction());
    } finally {
      setLoading(false);
    }
  };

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

  const calculateTotalProduction = () => {
    const foundingDate = new Date("1923-01-01");
    const now = new Date();
    const hoursSince1923 = Math.floor((now.getTime() - foundingDate.getTime()) / (1000 * 60 * 60));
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
            <h1 className="text-xl font-bold">Ygreen.tech</h1>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#produzione" className="text-sm font-medium hover:text-primary transition-colors">{t("nav.home")}</a>
            <a href="#tecnologia" className="text-sm font-medium hover:text-primary transition-colors">{t("nav.plants")}</a>
            <a href="#sostenibilita" className="text-sm font-medium hover:text-primary transition-colors">{t("nav.sustainability")}</a>
            <a href="#chi-siamo" className="text-sm font-medium hover:text-primary transition-colors">{t("nav.aboutUs")}</a>
            <a href="#contatti" className="text-sm font-medium hover:text-primary transition-colors">{t("nav.contact")}</a>
            <LoginButton />
            <LanguageSwitcher />
            <ThemeSwitch />
          </nav>
          <div className="md:hidden flex items-center gap-2">
            <LoginButton />
            <LanguageSwitcher />
            <ThemeSwitch />
          </div>
        </div>
      </header>

      <main>
        <motion.section
          className="relative py-24 md:py-32 overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}>

          <div className="absolute inset-0 bg-[url('/Screenshot_2025-11-18_alle_18.37.24.png')] bg-cover bg-center grayscale opacity-20"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/30 to-background"></div>
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              className="max-w-3xl mx-auto text-center space-y-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}>

              <Badge variant="secondary" className="mb-4">
                <Leaf className="w-3 h-3 mr-1" />
                {t("hero.subtitle")}
              </Badge>
              <h2 className="text-4xl md:text-6xl font-bold tracking-tight">
                {t("hero.title")}
                <span className="block text-primary mt-2" style={{ lineHeight: "1", fontSize: "32px" }}>{t("hero.banner")}</span>
              </h2>
              <div className="flex flex-wrap gap-4 justify-center pt-4">
                <Button size="lg" className="gap-2">
                  <Zap className="w-4 h-4" />
                  {t("hero.cta")}
                </Button>
                <Button size="lg" variant="outline">
                  {t("nav.contact")}
                </Button>
              </div>
            </motion.div>
          </div>
        </motion.section>

        <section id="produzione" className="py-16 bg-gradient-to-br from-primary/5 via-secondary/5 to-accent/5">
          <div className="container mx-auto px-4">
            <motion.div
              className="max-w-5xl mx-auto"
              {...fadeInUp}>

              <div className="text-center mb-8">
                <Badge variant="outline" className="mb-4">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {t("hero.stats")}
                </Badge>
                <h3 className="text-3xl md:text-4xl font-bold mb-4">{t("about.title")}</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  {t("about.description")}
                </p>
              </div>
              
              <Card className="overflow-hidden border-2">
                <CardContent className="p-8 md:p-12">
                  <div className="flex flex-col items-center justify-center space-y-6">
                    <div className="text-center">
                      <p className="text-sm text-muted-foreground mb-2">{t("stats.production")}</p>
                      <div className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        {loading ? (
                          <span className="animate-pulse">---</span>
                        ) : (
                          <>
                            <StatCounter end={totalProduction} duration={3000} decimals={2} /> MW
                          </>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-4 italic">
                        {loading ? t("hero.stats") : `${t("hero.stats")} - Real-time data from database`}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-8 pt-8 border-t">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Zap className="w-6 h-6 text-primary" />
                        </div>
                        <p className="text-2xl font-bold text-primary">{t("about.feature1.title")}</p>
                        <p className="text-sm text-muted-foreground mt-1">{t("about.feature1.description")}</p>
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Leaf className="w-6 h-6 text-secondary" />
                        </div>
                        <p className="text-2xl font-bold text-secondary">~120.000t</p>
                        <p className="text-sm text-muted-foreground mt-1">{t("stats.co2")}</p>
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Award className="w-6 h-6 text-accent" />
                        </div>
                        <p className="text-2xl font-bold text-accent">99.8%</p>
                        <p className="text-sm text-muted-foreground mt-1">{t("plants.efficiency")}</p>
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
              {...fadeInUp}>

              <Badge variant="outline" className="mb-4">
                <Zap className="w-3 h-3 mr-1" />
                {t("plants.badge")}
              </Badge>
              <h3 className="text-3xl md:text-4xl font-bold mb-4">{t("plants.title")}</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t("plants.plant1.description")}
              </p>
            </motion.div>

            <motion.div
              className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
              variants={staggerContainer}
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true }}>

              {[
              {
                icon: Zap,
                title: t("sustainability.item1.title"),
                description: t("sustainability.item1.description"),
                color: "primary"
              },
              {
                icon: TrendingUp,
                title: t("sustainability.item3.title"),
                description: t("sustainability.item3.description"),
                color: "secondary"
              },
              {
                icon: Award,
                title: t("sustainability.item4.title"),
                description: t("sustainability.item4.description"),
                color: "accent"
              }].
              map((item, index) =>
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
              )}
            </motion.div>

            <motion.div
              className="mt-12 max-w-3xl mx-auto"
              {...fadeInUp}>

              <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
                <CardContent className="p-8">
                  <h4 className="font-bold text-xl mb-4 text-center">{t("about.feature2.title")}</h4>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                        <p className="text-sm text-muted-foreground">
                          <strong className="text-foreground">{t("sustainability.item2.title")}</strong> {t("sustainability.item2.description")}
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                        <p className="text-sm text-muted-foreground">
                          <strong className="text-foreground">{t("about.feature3.title")}</strong> {t("about.feature3.description")}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-secondary rounded-full mt-2"></div>
                        <p className="text-sm text-muted-foreground">
                          <strong className="text-foreground">{t("plants.specs")}</strong> {t("plants.production")}
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-secondary rounded-full mt-2"></div>
                        <p className="text-sm text-muted-foreground">
                          <strong className="text-foreground">{t("plants.capacity")}</strong> {t("plants.capacityValue1")}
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
              {...fadeInUp}>

              <Badge variant="outline" className="mb-4">
                <Leaf className="w-3 h-3 mr-1" />
                {t("sustainability.badge")}
              </Badge>
              <h3 className="text-3xl md:text-4xl font-bold mb-4">{t("sustainability.title")}</h3>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t("sustainability.description")}
              </p>
            </motion.div>

            <motion.div
              className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto"
              variants={staggerContainer}
              initial="initial"
              whileInView="whileInView"
              viewport={{ once: true }}>

              {[
              {
                icon: Droplets,
                title: t("about.feature2.title"),
                description: t("about.feature2.description"),
                color: "primary"
              },
              {
                icon: Leaf,
                title: t("sustainability.item1.title"),
                description: t("sustainability.item1.description"),
                color: "secondary"
              },
              {
                icon: Award,
                title: t("about.feature3.title"),
                description: t("about.feature3.description"),
                color: "accent"
              }].
              map((item, index) =>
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
              )}
            </motion.div>
          </div>
        </section>

        <section id="chi-siamo" className="py-20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div
                className="text-center mb-12"
                {...fadeInUp}>

                <h3 className="text-3xl md:text-4xl font-bold mb-4">{t("nav.aboutUs")}</h3>
                <p className="text-muted-foreground">
                  {t("about.badge")}
                </p>
              </motion.div>

              <motion.div
                className="grid md:grid-cols-2 gap-8 items-center"
                variants={staggerContainer}
                initial="initial"
                whileInView="whileInView"
                viewport={{ once: true }}>

                <motion.div className="space-y-4" variants={fadeInUp}>
                  <p className="text-muted-foreground">
                    {t("about.description")}
                  </p>
                  <p className="text-muted-foreground">
                    {t("plants.plant1.description")}
                  </p>
                  <p className="text-muted-foreground">
                    {t("sustainability.description")}
                  </p>
                </motion.div>
                <motion.div
                  className="relative h-[400px] rounded-2xl overflow-hidden shadow-2xl"
                  variants={fadeInUp}>

                  <img
                    src="/ChatGPT_Image_Nov_20_2025_04_28_56_PM.png"
                    alt={t("about.imageAlt")}
                    className="w-full h-full object-cover" />

                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        <section id="contatti" className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              className="max-w-3xl mx-auto text-center space-y-6"
              {...fadeInUp}>

              <h3 className="text-3xl md:text-4xl font-bold">{t("contact.title")}</h3>
              <p className="text-muted-foreground">
                {t("contact.description")}
              </p>
              <Card className="text-left">
                <CardContent className="p-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">{t("contact.address")}</p>
                      <p className="text-sm text-muted-foreground">Robassomero, Torino</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Zap className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">{t("nav.plants")}</p>
                      <p className="text-sm text-muted-foreground">{t("plants.title")}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-primary mt-1" />
                    <div>
                      <p className="font-medium">{t("about.badge")}</p>
                      <p className="text-sm text-muted-foreground">{t("about.title")}</p>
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
                  <p className="text-xs text-muted-foreground">{t("footer.description")}</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">{t("footer.legal")}</h4>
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
              © 2025 Ygreen.tech - Losetta Srl. {t("footer.rights")}
            </p>
          </div>
        </div>
      </footer>
    </div>);

}