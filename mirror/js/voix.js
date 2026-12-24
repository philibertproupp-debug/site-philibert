/* Révélation à l'oreille : synthèse vocale d'iOS, locale et hors ligne. */
import { dit } from './cartes.js';
let voix = null;
const choisir = () => { const l = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('fr')); voix = l.find((v) => v.localService && v.lang === 'fr-FR') || l[0] || null; };
export const voixPossible = 'speechSynthesis' in window;
if (voixPossible) { choisir(); speechSynthesis.addEventListener?.('voiceschanged', choisir); }

/** À appeler dans un geste de l'utilisateur : iOS n'autorise la parole qu'ainsi. */
export function amorcer() { if (!voixPossible) return; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
export function parler(texte) {
  if (!voixPossible) return; speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte); u.lang = 'fr-FR'; if (voix) u.voice = voix; u.rate = 1.05; speechSynthesis.speak(u);
}
export const direCarte = (c) => parler(dit(c));
export const taire = () => voixPossible && speechSynthesis.cancel();
