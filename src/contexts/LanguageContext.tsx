
import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Language = "it" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  it: {
    // Navigation
    "nav.home": "Home",
    "nav.aboutUs": "Chi Siamo",
    "nav.plants": "Le Nostre Centrali",
    "nav.sustainability": "Sostenibilità",
    "nav.contact": "Contatti",
    "nav.admin": "Admin",
    
    // Hero Section
    "hero.title": "Energia Pulita",
    "hero.subtitle": "dalle Alpi Piemontesi",
    "hero.description": "Due centrali idroelettriche a Robassomero che producono energia rinnovabile rispettando l'ambiente e il territorio",
    "hero.cta": "Scopri di più",
    "hero.stats": "Statistiche in Tempo Reale",
    
    // Stats
    "stats.production": "Produzione Annua",
    "stats.co2": "CO₂ Risparmiata",
    "stats.homes": "Case Alimentate",
    "stats.trees": "Alberi Equivalenti",
    "stats.productionUnit": "MWh",
    "stats.co2Unit": "tonnellate",
    "stats.homesUnit": "famiglie",
    "stats.treesUnit": "alberi",
    
    // About Section
    "about.badge": "La Nostra Storia",
    "about.title": "Energia Idroelettrica dal 1995",
    "about.description": "Con sede a Robassomero, in provincia di Torino, gestiamo due moderne centrali idroelettriche che sfruttano la forza dell'acqua delle Alpi per produrre energia pulita e sostenibile. Il nostro impegno è quello di fornire energia rinnovabile preservando l'ecosistema locale.",
    "about.feature1.title": "30 Anni",
    "about.feature1.description": "di esperienza nel settore idroelettrico",
    "about.feature2.title": "100% Rinnovabile",
    "about.feature2.description": "energia pulita senza emissioni",
    "about.feature3.title": "Territorio",
    "about.feature3.description": "rispetto per l'ambiente alpino",
    
    // Plants Section
    "plants.badge": "Le Nostre Centrali",
    "plants.title": "Impianti all'Avanguardia",
    "plants.plant1.name": "Centrale Idroelettrica Stura",
    "plants.plant1.description": "La nostra centrale principale sul torrente Stura di Lanzo, con una capacità di 2.5 MW. Utilizza tecnologie moderne per massimizzare l'efficienza riducendo al minimo l'impatto ambientale.",
    "plants.plant2.name": "Centrale Idroelettrica Ceronda",
    "plants.plant2.description": "Impianto secondario sul torrente Ceronda da 1.8 MW, perfettamente integrato nel paesaggio naturale. Opera in armonia con il ciclo idrico del territorio.",
    "plants.specs": "Specifiche Tecniche",
    "plants.capacity": "Capacità",
    "plants.production": "Produzione Annua",
    "plants.efficiency": "Efficienza",
    "plants.capacityValue1": "2.5 MW",
    "plants.capacityValue2": "1.8 MW",
    "plants.productionValue1": "8,500 MWh",
    "plants.productionValue2": "6,200 MWh",
    "plants.efficiencyValue": "92%",
    
    // Sustainability Section
    "sustainability.badge": "Impatto Ambientale",
    "sustainability.title": "Il Nostro Impegno per l'Ambiente",
    "sustainability.description": "Produciamo energia pulita rispettando l'ecosistema fluviale e contribuendo attivamente alla transizione energetica del Piemonte.",
    "sustainability.item1.title": "Zero Emissioni",
    "sustainability.item1.description": "Le nostre centrali non producono CO₂ o altri gas serra",
    "sustainability.item2.title": "Biodiversità",
    "sustainability.item2.description": "Sistemi di passaggio per la fauna ittica e monitoraggio costante",
    "sustainability.item3.title": "Efficienza Idrica",
    "sustainability.item3.description": "Utilizzo ottimizzato dell'acqua senza sprechi",
    "sustainability.item4.title": "Energia Locale",
    "sustainability.item4.description": "Alimentiamo il territorio riducendo le perdite di trasmissione",
    
    // Gallery Section
    "gallery.badge": "Galleria Fotografica",
    "gallery.title": "Le Nostre Centrali in Immagini",
    
    // Contact Section
    "contact.badge": "Contattaci",
    "contact.title": "Hai Domande?",
    "contact.description": "Siamo a disposizione per fornire informazioni sui nostri impianti e sulla produzione di energia idroelettrica.",
    "contact.address": "Via Roma 123, 10070 Robassomero (TO)",
    "contact.phone": "+39 011 123 4567",
    "contact.email": "info@losetta.energy",
    "contact.form.name": "Nome",
    "contact.form.email": "Email",
    "contact.form.message": "Messaggio",
    "contact.form.send": "Invia Messaggio",
    
    // Footer
    "footer.description": "Energia pulita e sostenibile dalle Alpi Piemontesi dal 1995",
    "footer.company": "Azienda",
    "footer.about": "Chi Siamo",
    "footer.plants": "Centrali",
    "footer.sustainability": "Sostenibilità",
    "footer.careers": "Lavora con noi",
    "footer.legal": "Legale",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Termini e Condizioni",
    "footer.cookie": "Cookie Policy",
    "footer.contact": "Contatti",
    "footer.rights": "Tutti i diritti riservati.",
    
    // Admin
    "admin.title": "Pannello Amministratore",
    "admin.welcome": "Benvenuto nel pannello di gestione",
    "admin.logout": "Esci",
    "admin.stats.title": "Statistiche Produzione",
    "admin.gallery.title": "Gestione Galleria",
    "admin.gallery.upload": "Carica Nuova Immagine",
    "admin.gallery.delete": "Elimina",
    "admin.gallery.loading": "Caricamento in corso...",
    "admin.gallery.success": "Immagine caricata con successo!",
    "admin.gallery.error": "Errore durante il caricamento",
    
    // Login
    "login.title": "Accedi",
    "login.google": "Accedi con Google",
    "login.loading": "Caricamento...",
  },
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.aboutUs": "About Us",
    "nav.plants": "Our Plants",
    "nav.sustainability": "Sustainability",
    "nav.contact": "Contact",
    "nav.admin": "Admin",
    
    // Hero Section
    "hero.title": "Clean Energy",
    "hero.subtitle": "from the Piedmont Alps",
    "hero.description": "Two hydroelectric plants in Robassomero producing renewable energy while respecting the environment and territory",
    "hero.cta": "Learn More",
    "hero.stats": "Real-Time Statistics",
    
    // Stats
    "stats.production": "Annual Production",
    "stats.co2": "CO₂ Saved",
    "stats.homes": "Homes Powered",
    "stats.trees": "Tree Equivalent",
    "stats.productionUnit": "MWh",
    "stats.co2Unit": "tonnes",
    "stats.homesUnit": "families",
    "stats.treesUnit": "trees",
    
    // About Section
    "about.badge": "Our Story",
    "about.title": "Hydroelectric Energy Since 1995",
    "about.description": "Based in Robassomero, in the province of Turin, we manage two modern hydroelectric plants that harness the power of Alpine water to produce clean and sustainable energy. Our commitment is to provide renewable energy while preserving the local ecosystem.",
    "about.feature1.title": "30 Years",
    "about.feature1.description": "of experience in hydroelectric sector",
    "about.feature2.title": "100% Renewable",
    "about.feature2.description": "clean energy without emissions",
    "about.feature3.title": "Territory",
    "about.feature3.description": "respect for Alpine environment",
    
    // Plants Section
    "plants.badge": "Our Plants",
    "plants.title": "State-of-the-Art Facilities",
    "plants.plant1.name": "Stura Hydroelectric Plant",
    "plants.plant1.description": "Our main plant on the Stura di Lanzo stream, with a capacity of 2.5 MW. It uses modern technologies to maximize efficiency while minimizing environmental impact.",
    "plants.plant2.name": "Ceronda Hydroelectric Plant",
    "plants.plant2.description": "Secondary plant on the Ceronda stream with 1.8 MW, perfectly integrated into the natural landscape. It operates in harmony with the territory's water cycle.",
    "plants.specs": "Technical Specifications",
    "plants.capacity": "Capacity",
    "plants.production": "Annual Production",
    "plants.efficiency": "Efficiency",
    "plants.capacityValue1": "2.5 MW",
    "plants.capacityValue2": "1.8 MW",
    "plants.productionValue1": "8,500 MWh",
    "plants.productionValue2": "6,200 MWh",
    "plants.efficiencyValue": "92%",
    
    // Sustainability Section
    "sustainability.badge": "Environmental Impact",
    "sustainability.title": "Our Commitment to the Environment",
    "sustainability.description": "We produce clean energy while respecting the river ecosystem and actively contributing to Piedmont's energy transition.",
    "sustainability.item1.title": "Zero Emissions",
    "sustainability.item1.description": "Our plants produce no CO₂ or other greenhouse gases",
    "sustainability.item2.title": "Biodiversity",
    "sustainability.item2.description": "Fish passage systems and constant monitoring",
    "sustainability.item3.title": "Water Efficiency",
    "sustainability.item3.description": "Optimized water use without waste",
    "sustainability.item4.title": "Local Energy",
    "sustainability.item4.description": "We power the territory reducing transmission losses",
    
    // Gallery Section
    "gallery.badge": "Photo Gallery",
    "gallery.title": "Our Plants in Images",
    
    // Contact Section
    "contact.badge": "Contact Us",
    "contact.title": "Have Questions?",
    "contact.description": "We are available to provide information about our plants and hydroelectric energy production.",
    "contact.address": "Via Roma 123, 10070 Robassomero (TO), Italy",
    "contact.phone": "+39 011 123 4567",
    "contact.email": "info@losetta.energy",
    "contact.form.name": "Name",
    "contact.form.email": "Email",
    "contact.form.message": "Message",
    "contact.form.send": "Send Message",
    
    // Footer
    "footer.description": "Clean and sustainable energy from the Piedmont Alps since 1995",
    "footer.company": "Company",
    "footer.about": "About Us",
    "footer.plants": "Plants",
    "footer.sustainability": "Sustainability",
    "footer.careers": "Careers",
    "footer.legal": "Legal",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms & Conditions",
    "footer.cookie": "Cookie Policy",
    "footer.contact": "Contact",
    "footer.rights": "All rights reserved.",
    
    // Admin
    "admin.title": "Admin Dashboard",
    "admin.welcome": "Welcome to the management panel",
    "admin.logout": "Logout",
    "admin.stats.title": "Production Statistics",
    "admin.gallery.title": "Gallery Management",
    "admin.gallery.upload": "Upload New Image",
    "admin.gallery.delete": "Delete",
    "admin.gallery.loading": "Uploading...",
    "admin.gallery.success": "Image uploaded successfully!",
    "admin.gallery.error": "Error during upload",
    
    // Login
    "login.title": "Sign In",
    "login.google": "Sign in with Google",
    "login.loading": "Loading...",
  },
};

interface LanguageProviderProps {
  children: ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>("it");

  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language;
    if (savedLanguage && (savedLanguage === "it" || savedLanguage === "en")) {
      setLanguageState(savedLanguage);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
  };

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations.it] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
