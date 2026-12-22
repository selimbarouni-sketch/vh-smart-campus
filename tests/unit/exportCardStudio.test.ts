import { describe, expect, it } from 'vitest';
import { BADGE_BUS, BADGE_CANTINE, COLONNES_CARDSTUDIO, ligneCardStudio, nomFichierCardStudio, versHex } from '../../src/domain/exportCardStudio';
import { couleurClasse } from '../../src/domain/couleursClasses';
import type { Eleve } from '../../src/domain/types';

const eleve = (p: Partial<Eleve>): Eleve => ({ id: 'x', nom: 'Barbouchi', prenom: 'Bilel', classe: '1re A', actif: true, cantineAutorisee: true, ...p });
const JETON = 'VHSC-IKH6SGPKG2EZV53ODJHFDSU7';

describe('Export CardStudio', () => {
  it('convertit les couleurs en hexadécimal', () => {
    expect(versHex('#FFF')).toBe('#ffffff');
    expect(versHex('#214E8C')).toBe('#214e8c');
    expect(versHex('hsl(0 100% 50%)')).toBe('#ff0000');
    expect(versHex('hsl(120 100% 25%)')).toBe('#008000');
    expect(versHex('hsl(215 62% 34%)')).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('utilise la couleur de l\'application pour chaque classe', () => {
    const l = ligneCardStudio(eleve({}), JETON);
    expect(l.Couleur).toBe(versHex(couleurClasse('1re A').fond));
    expect(l.CouleurTexte).toBe('#ffffff');
  });

  it('remplit la cantine et le bus selon les droits de l\'élève', () => {
    const les2 = ligneCardStudio(eleve({ bus: true }), JETON);
    expect(les2).toMatchObject({ DemiPension: 'Oui', Transport: 'Oui', BadgeCantine: BADGE_CANTINE, BadgeBus: BADGE_BUS });
    const cantineSeule = ligneCardStudio(eleve({ bus: false }), JETON);
    expect(cantineSeule).toMatchObject({ DemiPension: 'Oui', Transport: 'Non', BadgeCantine: BADGE_CANTINE, BadgeBus: '' });
    const aucun = ligneCardStudio(eleve({ cantineAutorisee: false }), JETON);
    expect(aucun).toMatchObject({ DemiPension: 'Non', Transport: 'Non', BadgeCantine: '', BadgeBus: '', Externe: 'Oui' });
    expect(les2.Externe).toBe('Non');
  });

  it('met le nom en majuscules et déduit la photo du code QR', () => {
    const l = ligneCardStudio(eleve({}), JETON);
    expect(l.Nom).toBe('BARBOUCHI');
    expect(l.QR).toBe(JETON);
    expect(l.Photo).toBe(`${JETON}.jpg`);
    expect(Object.keys(l)).toEqual([...COLONNES_CARDSTUDIO]);
  });

  it('laisse le QR et la photo vides sans code actif', () => {
    const l = ligneCardStudio(eleve({}), null);
    expect(l.QR).toBe('');
    expect(l.Photo).toBe('');
  });

  it('produit un nom de fichier sans caractère risqué', () => {
    expect(nomFichierCardStudio('1re A', new Date('2026-12-22T10:00:00Z'))).toBe('eleves-cardstudio-1re-A-2026-12-22.xlsx');
    expect(nomFichierCardStudio('', new Date('2026-12-22T10:00:00Z'))).toBe('eleves-cardstudio-toutes-les-classes-2026-12-22.xlsx');
  });
});
