// Export de la liste des élèves pour Zebra CardStudio (impression des cartes en série).
// Une ligne par élève. Les couleurs sont celles de l'application (couleurClasse), en hexadécimal.
import type { Eleve } from './types';
import { couleurClasse } from './couleursClasses';

export const COLONNES_CARDSTUDIO = [
  'Nom', 'Prenom', 'Classe', 'QR', 'Couleur', 'CouleurTexte', 'Photo', 'DemiPension', 'Transport', 'BadgeCantine', 'BadgeBus', 'Externe',
] as const;

export type ColonneCardStudio = (typeof COLONNES_CARDSTUDIO)[number];
export type LigneCardStudio = Record<ColonneCardStudio, string>;

export const BADGE_CANTINE = 'BadgeCantine.png';
export const BADGE_BUS = 'BadgeBus.png';

const deuxChiffres = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');

/** Convertit « hsl(215 62% 34%) », « #fff » ou « #214e8c » en « #rrggbb ». */
export function versHex(css: string): string {
  const c = css.trim();
  if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(c)) return `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}`.toLowerCase();
  const m = c.match(/^hsl\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%\s*\)$/i);
  if (!m) return '#000000';
  const h = (Number(m[1]) % 360 + 360) % 360, s = Number(m[2]) / 100, l = Number(m[3]) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return `#${deuxChiffres(f(0) * 255)}${deuxChiffres(f(8) * 255)}${deuxChiffres(f(4) * 255)}`;
}

/**
 * Ligne d'export d'un élève.
 * - DemiPension : « Oui » si la cantine est autorisée.
 * - Transport : « Oui » si l'élève prend le bus.
 * - BadgeCantine / BadgeBus : nom de l'image du badge à afficher, vide sinon (le badge n'apparaît alors pas sur la carte).
 * - Externe : « Oui » si la cantine n'est pas autorisée (l'inverse de DemiPension).
 * - Photo : nom du fichier photo attendu, c'est-à-dire le code QR + « .jpg ».
 */
export function ligneCardStudio(e: Eleve, jeton: string | null): LigneCardStudio {
  const c = couleurClasse(e.classe);
  return {
    Nom: e.nom.trim().toUpperCase(),
    Prenom: e.prenom.trim(),
    Classe: e.classe,
    QR: jeton ?? '',
    Couleur: versHex(c.fond),
    CouleurTexte: versHex(c.texte),
    Photo: jeton ? `${jeton}.jpg` : '',
    DemiPension: e.cantineAutorisee ? 'Oui' : 'Non',
    Transport: e.bus ? 'Oui' : 'Non',
    BadgeCantine: e.cantineAutorisee ? BADGE_CANTINE : '',
    BadgeBus: e.bus ? BADGE_BUS : '',
    Externe: e.cantineAutorisee ? 'Non' : 'Oui',
  };
}

/** Nom de fichier sûr : « eleves-cardstudio-1re-B-2026-12-22.xlsx ». */
export function nomFichierCardStudio(classe: string, date: Date): string {
  const partie = (classe || 'toutes-les-classes').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `eleves-cardstudio-${partie}-${date.toISOString().slice(0, 10)}.xlsx`;
}
