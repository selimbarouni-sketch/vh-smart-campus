// Import d'un calendrier ICS exporté de PRONOTE (FICTIF), en MODE DÉMONSTRATION.
import { expect, test } from '@playwright/test';

const JETON_YASSINE = `VHSC-${'DEMOYASSINE'.padEnd(24, 'A')}`;
const evt = (debut: string, fin: string, matiere: string, salle: string) => [
  'BEGIN:VEVENT', `DTSTART;TZID=Africa/Tunis:${debut}`, `DTEND;TZID=Africa/Tunis:${fin}`,
  `SUMMARY:${matiere}`, `LOCATION:${salle}`, 'DESCRIPTION:1re B\\, enseignant fictif', 'END:VEVENT',
];
// Semaine du 7 septembre 2026 = semaine A, semaine du 14 = semaine B.
const ICS = [
  'BEGIN:VCALENDAR', 'VERSION:2.0',
  ...evt('20260907T080000', '20260907T100000', 'Mathématiques', 'Salle 12'),
  ...evt('20260914T080000', '20260914T100000', 'Mathématiques', 'Salle 12'),
  ...evt('20260907T100000', '20260907T120000', 'SVT', 'Labo 1'),
  ...evt('20260914T100000', '20260914T120000', 'Physique-chimie', 'Labo 2'),
  'END:VCALENDAR',
].join('\r\n');

test('calendrier ICS PRONOTE : import, vérification, publication puis scan', async ({ page }) => {
  // Lundi 14 septembre 2026, 10 h 30 à Djerba (semaine B).
  await page.clock.setFixedTime(new Date('2026-09-14T09:30:00Z'));
  await page.goto('/');
  await page.getByLabel('Adresse e-mail').fill('admin@demo.local');
  await page.getByLabel('Mot de passe').fill('demo');
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByText('MODE DÉMONSTRATION')).toBeVisible();

  await page.goto('/edt/import');
  await page.getByTestId('fichier-edt').setInputFiles({ name: 'pronote-1reB.ics', mimeType: 'text/calendar', buffer: Buffer.from(ICS) });
  await expect(page.getByTestId('infos-ics')).toContainText('4 cours lus');
  await page.getByLabel('Classe', { exact: true }).fill('1re B');
  await page.getByRole('button', { name: 'Importer le calendrier' }).click();

  await expect(page.getByText('C. Vérification obligatoire')).toBeVisible();
  // Mathématiques (toutes les semaines), SVT (A), Physique-chimie (B)
  await expect(page.getByTestId('ligne-seance')).toHaveCount(3);
  await expect(page.getByText(/calendrier ICS \(PRONOTE\)/)).toBeVisible();
  await page.getByTestId('case-relu').check();
  await page.getByRole('button', { name: 'Valider la vérification' }).click();
  await expect(page.getByText('Vérification validée')).toBeVisible();
  await page.getByRole('button', { name: 'Publier cet emploi du temps' }).click();
  await expect(page.getByText(/Emploi du temps publié le/)).toBeVisible();

  await page.goto('/edt');
  await page.getByLabel('Code du QR (saisie manuelle)').fill(JETON_YASSINE);
  await page.getByRole('button', { name: 'Valider' }).click();
  const fiche = page.getByTestId('resultat-edt');
  await expect(fiche).toContainText('Semaine B');
  await expect(fiche.locator('.seance').first()).toContainText('COURS EN COURS');
  await expect(fiche.locator('.seance').first()).toContainText('Physique-chimie');
  await expect(fiche.locator('.seance').first()).toContainText('Labo 2');
});
