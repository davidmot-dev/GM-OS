import { gmToast } from '../../../../stores/useToastStore';
import { entreeDeLaTable } from '../../../dice/systemes/yearZero';
import { pontDesTables } from '../../../tables/pontDesTables';
import type { TableEntry } from '../../../tables/types';

/** La ligne d'une table de Table-OS ; `null`, et David est prévenu, quand la table manque. */
export async function lireLaLigne({ univers, table }: { univers: string; table: string }, lu: number): Promise<TableEntry | null | undefined> {
    const data = await pontDesTables()?.loadTable(univers, table).catch(() => null);
    if (data) return entreeDeLaTable(data.entries, lu);
    gmToast(`La table « ${univers} / ${table} » est introuvable : la tirer à la main.`, 'warning');
    return null;
}
