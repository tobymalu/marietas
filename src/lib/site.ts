export const site = {
  name: "Islas Marietas",
  // Dominio canónico (sin www): canonical, hreflang, sitemap, Open Graph y JSON-LD.
  url: "https://islamarietas.com",
  email: "info@islamarietas.com",
  phone: {
    display: "+52 322 304 8986",
    e164: "+523223048986",
  },
  whatsapp: {
    number: "523223048986",
    // Inicio de todos los mensajes prellenados (identifica que vienen del sitio).
    intro: {
      es: "Vi en la página de Marietas tu contacto.",
      en: "Hi! I found your contact on the Islas Marietas website (English).",
    },
  },
  social: {
    instagram: "https://www.instagram.com/islamarietas",
    facebook: "https://www.facebook.com/islamarietas",
  },
} as const;

export const PARTNERS = [
  { name: "Vallarta Mágico", url: "https://www.vallartamagico.com" },
  { name: "Praben", url: "https://www.praben.com" },
  { name: "Nubenca", url: "https://www.nubenca.com" },
  { name: "PV Luxury Concierge", url: "https://pvluxuryconcierge.com" },
  { name: "Hola Punta Mita", url: "https://holapuntamita.com" },
] as const;

export const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/tours/", label: "Tours" },
  { href: "/nosotros/", label: "Nosotros" },
  { href: "/galeria/", label: "Galería" },
  { href: "/blog/", label: "Blog" },
  { href: "/contacto/", label: "Contacto" },
] as const;

export const NAV_LINKS_EN = [
  { href: "/en/", label: "Home" },
  { href: "/en/tours/", label: "Tours" },
  { href: "/en/about/", label: "About us" },
  { href: "/en/gallery/", label: "Gallery" },
  { href: "/en/blog/", label: "Blog" },
  { href: "/en/contact/", label: "Contact" },
] as const;

export type SiteLanguage = "es" | "en";

export const languageLabels = {
  es: "Español",
  en: "English",
} as const;

/**
 * Mensaje prellenado: frase del sitio + tour o página de origen, en el idioma
 * de la página, para saber desde dónde escribe cada cliente.
 * Ej.: "Vi en la página de Marietas tu contacto. Me interesa: Tour Playa Escondida."
 */
export function whatsappMessage(context: string, lang: SiteLanguage = "es") {
  const interest = lang === "en" ? "I'm interested in" : "Me interesa";
  return `${site.whatsapp.intro[lang]} ${interest}: ${context}.`;
}

/** Enlace wa.me con el mensaje prellenado del tour o página. */
export function whatsappUrl(context: string, lang: SiteLanguage = "es") {
  return `https://wa.me/${site.whatsapp.number}?text=${encodeURIComponent(whatsappMessage(context, lang))}`;
}
