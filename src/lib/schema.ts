// Datos estructurados (JSON-LD) compartidos entre páginas e idiomas.
import type { FaqItem } from "./home-content";
import { absoluteImageUrl } from "./images";
import { site, type SiteLanguage } from "./site";
import { tourPriceNote } from "./tours";

export const organizationId = `${site.url}/#organization`;

export async function travelAgencySchema() {
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": organizationId,
    name: site.name,
    url: site.url,
    logo: await absoluteImageUrl("/imgMarietas/MarietasLogo.png", 512),
    image: await absoluteImageUrl("/imgMarietas/portada.jpg"),
    telephone: site.phone.e164,
    email: site.email,
    areaServed: "Islas Marietas, Bahía de Banderas, Nayarit, México",
    sameAs: [site.social.instagram, site.social.facebook],
  };
}

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function aboutPageSchema(meta: {
  name: string;
  path: string;
  inLanguage: string;
  parkDescription: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: meta.name,
    url: new URL(meta.path, site.url).href,
    inLanguage: meta.inLanguage,
    about: {
      "@type": "TravelAgency",
      "@id": organizationId,
      name: site.name,
      url: site.url,
      telephone: site.phone.e164,
      email: site.email,
      sameAs: [site.social.instagram, site.social.facebook],
    },
    mentions: {
      "@type": "TouristAttraction",
      name: "Parque Nacional Islas Marietas",
      description: meta.parkDescription,
      geo: { "@type": "GeoCoordinates", latitude: 20.6983, longitude: -105.5717 },
    },
  };
}

interface TourSchemaInput {
  data: {
    nombre: string;
    resumen: string;
    precios: { etiqueta: string; precio: number; moneda: string; tipo: string }[];
    nota_precio?: string;
    cargos_muelle: boolean;
    duracion: string;
    galeria: { imagen: string }[];
    faq: FaqItem[];
  };
  /** Ruta de la ficha, p. ej. "/tours/playa-escondida/". */
  path: string;
  lang: SiteLanguage;
}

/**
 * JSON-LD de una ficha de tour:
 * - Product + TouristTrip con una oferta por tarifa base (MXN, o la moneda que
 *   tenga cada tarifa, p. ej. USD). Los cargos del muelle NO se suman al precio:
 *   van como nota transparente en cada oferta.
 * - BreadcrumbList Inicio › Tours › tour.
 * - FAQPage con las preguntas visibles en la ficha (si las tiene).
 */
export async function tourSchemas({ data, path, lang }: TourSchemaInput) {
  const en = lang === "en";
  const url = new URL(path, site.url).href;
  const note = tourPriceNote(data, lang);
  const standard = data.precios.filter((price) => price.tipo === "estandar");
  const images = await Promise.all(
    data.galeria.slice(0, 3).map((image) => absoluteImageUrl(image.imagen)),
  );

  const trip: Record<string, unknown> = {
    "@context": "https://schema.org",
    // Product solo si hay precio publicado (Google exige `offers` en Product).
    "@type": standard.length > 0 ? ["Product", "TouristTrip"] : "TouristTrip",
    "@id": `${url}#tour`,
    name: data.nombre,
    description: data.resumen,
    url,
    image: images,
    inLanguage: en ? "en-US" : "es-MX",
    brand: { "@type": "Brand", name: site.name },
    provider: { "@id": organizationId },
    itinerary: {
      "@type": "TouristAttraction",
      name: "Parque Nacional Islas Marietas",
      geo: { "@type": "GeoCoordinates", latitude: 20.6983, longitude: -105.5717 },
    },
  };
  if (standard.length > 0) {
    trip.offers = standard.map((price) => ({
      "@type": "Offer",
      name: price.etiqueta,
      price: price.precio.toFixed(2),
      priceCurrency: price.moneda,
      availability: "https://schema.org/InStock",
      url,
      seller: { "@id": organizationId },
      ...(note && { description: note }),
    }));
  }

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: en ? "Home" : "Inicio", item: new URL(en ? "/en/" : "/", site.url).href },
      { name: "Tours", item: new URL(en ? "/en/tours/" : "/tours/", site.url).href },
      { name: data.nombre, item: url },
    ].map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
  };

  return [trip, breadcrumb, ...(data.faq.length > 0 ? [faqSchema(data.faq)] : [])];
}
