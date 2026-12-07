import { formatFee, pierFees, pierFeesNote, pierFeesSentence } from "./park";
import type { SiteLanguage } from "./site";

// Nota de precio de un tour: la escrita en su ficha o, si no tiene y paga
// cargos en el muelle, la generada con las tarifas vigentes.
export function tourPriceNote(
  data: { nota_precio?: string; cargos_muelle: boolean },
  lang: SiteLanguage = "es",
) {
  if (data.nota_precio) return data.nota_precio;
  return data.cargos_muelle ? pierFeesNote(lang) : "";
}

interface TourPrice {
  precio: number;
  moneda: string;
  tipo: string;
}

// Precio "desde" que se muestra en tarjetas y fichas: la tarifa de adulto,
// que por convención es la PRIMERA tarifa estándar de `precios`.
// Devuelve null cuando el tour se cotiza (sin precios publicados).
export function adultPrice(precios: TourPrice[]) {
  const adult = precios.find((price) => price.tipo === "estandar");
  if (!adult) return null;
  return { amount: adult.precio, currency: adult.moneda };
}

/**
 * Rellena marcadores en textos de una ficha (SEO, FAQ) con datos vigentes,
 * para no escribir montos a mano:
 * {precio} = tarifa de adulto · {brazalete} / {impuesto} = cargos del muelle
 * · {cargos} = frase completa de cargos del muelle.
 */
export function fillTourTokens(
  text: string,
  precios: TourPrice[],
  lang: SiteLanguage = "es",
) {
  const locale = lang === "en" ? "en-US" : "es-MX";
  const adult = adultPrice(precios);
  const fee = (id: string) => {
    const item = pierFees.items.find((f) => f.id === id);
    return item ? formatFee(item.monto, lang) : "";
  };
  const price = adult
    ? lang === "en"
      ? `${adult.currency} $${adult.amount.toLocaleString(locale)}`
      : `$${adult.amount.toLocaleString(locale)} ${adult.currency}`
    : "";
  return text
    .replaceAll("{precio}", price)
    .replaceAll("{brazalete}", fee("brazalete-anp"))
    .replaceAll("{impuesto}", fee("impuesto-portuario"))
    .replaceAll("{cargos}", pierFeesSentence(lang));
}
