import { beforeEach, describe, expect, it } from 'vitest';
import { DepotMemoire, etatDemo } from '../../src/data/depotMemoire';

let depot: DepotMemoire;
beforeEach(() => { depot = new DepotMemoire(etatDemo(), false); });

describe('Photos des élèves', () => {
  it('renvoie null sans photo, puis la photo enregistrée', async () => {
    expect(await depot.lirePhoto('demo-e1')).toBeNull();
    await depot.enregistrerPhoto('demo-e1', 'data:image/jpeg;base64,AAAA');
    expect(await depot.lirePhoto('demo-e1')).toBe('data:image/jpeg;base64,AAAA');
    expect(await depot.lirePhoto('demo-e2')).toBeNull();
  });
});
