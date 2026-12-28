import path from 'node:path';
import { randomUUID } from 'node:crypto';
import fs from 'fs-extra';
import { app, ipcMain, type IpcMainInvokeEvent } from 'electron';

/**
 * **Les images des paquets importés dans Deck-OS** — registre § 381, T2.
 *
 * ```
 * userData/paquets-importes/<dossierId>/          card_1.webp…, back.webp, textes.json
 * userData/paquets-importes/.provisoire/<id>/     un import en cours
 * userData/backups/paquets-importes/<dossierId>/  la copie de sauvegarde
 * ```
 *
 * Ce module est le **seul écrivain** de ces dossiers. Trois règles :
 *
 * - un paquet n'arrive à sa place qu'entier, par renommage ; sinon rien ne reste ;
 * - la copie de sauvegarde ne s'efface jamais d'ici ;
 * - un identifiant venu de l'écran est contrôlé avant de devenir un chemin.
 *
 * ⛔ `app.getPath('userData')` VERROUILLE le chemin des données : dans des
 * fonctions seulement, jamais à l'évaluation du module.
 */
const NOM = 'paquets-importes';
const TEXTES = 'textes.json';
const TAILLE_MAX = 20 * 1024 * 1024;

function racine(): string {
    return path.join(app.getPath('userData'), NOM);
}
function miroir(): string {
    return path.join(app.getPath('userData'), 'backups', NOM);
}
function provisoires(): string {
    return path.join(racine(), '.provisoire');
}

/** Le sous-dossier d'un paquet. Un UUID ne contient ni barre ni point : il ne peut pas sortir. */
function dossierDe(parent: string, dossierId: string): string {
    if (typeof dossierId !== 'string' || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(dossierId)) {
        throw new Error('Identifiant de paquet importé invalide.');
    }
    return path.join(parent, dossierId);
}

const NOM_D_IMAGE = /^(back|card_[1-9]\d{0,3})\.webp$/;

/**
 * **`assets/…` est l'adresse d'un fichier livré avec GM-OS**, comme la carte d'un paquet
 * créé à la main. Vite le sert depuis `public/`, l'application construite depuis `dist/` ;
 * le chercher à la racine rendait 404, et le Player Hub restait vide.
 */
function fichierLivre(demande: string): string {
    const nette = path.posix.normalize(demande.replace(/\\/g, '/').replace(/^\//, ''));
    if (!nette.startsWith('assets/')) return demande;
    const appRoot = process.env.APP_ROOT || process.cwd();
    return ['public', 'dist'].map(dossier => path.join(appRoot, dossier, nette)).find(f => fs.existsSync(f)) ?? demande;
}

/**
 * Le chemin réel d'une image demandée par une fenêtre ou une tablette. `assets/…` se
 * trouve par `fichierLivre` ; ce qui n'est pas `paquets-importes/…` ressort tel quel.
 * `null` : refusé — dossier inventé, ou fichier qui n'est pas une image, `textes.json` le premier.
 */
export function cheminServable(demande: string): string | null {
    const morceaux = demande.replace(/^\//, '').split('/');
    if (morceaux[0] !== NOM) return fichierLivre(demande);
    if (morceaux.length !== 3 || !NOM_D_IMAGE.test(morceaux[2])) return null;
    try {
        return path.join(dossierDe(racine(), morceaux[1]), morceaux[2]);
    } catch {
        return null;
    }
}

export interface PaquetAClore {
    dossierId: string;
    /** Un texte par carte, vide s'il n'y en a pas : leur nombre EST le nombre de cartes. */
    textes: string[];
}

export async function ouvrirUnImport(): Promise<string> {
    const dossierId = randomUUID();
    await fs.ensureDir(dossierDe(provisoires(), dossierId));
    return dossierId;
}

export async function ecrireUneImage(dossierId: string, nom: string, octets: Uint8Array): Promise<void> {
    const dossier = dossierDe(provisoires(), dossierId);
    if (!NOM_D_IMAGE.test(nom)) throw new Error(`Nom d'image refusé : ${nom}`);
    const image = Buffer.from(octets);
    const estWebp = image.toString('latin1', 0, 4) === 'RIFF' && image.toString('latin1', 8, 12) === 'WEBP';
    if (!estWebp || image.length > TAILLE_MAX) throw new Error(`Image refusée : ${nom}`);
    // Sans `ensureDir` : un import abandonné ne doit pas renaître d'une écriture en retard.
    await fs.writeFile(path.join(dossier, nom), image);
}

/** Sous Windows, un antivirus qui lit le dossier fait échouer le renommage un instant. */
async function deplacer(de: string, vers: string): Promise<void> {
    if (await fs.pathExists(vers)) throw new Error('Un paquet occupe déjà cette place.');
    for (let essai = 1; ; essai++) {
        try {
            return await fs.rename(de, vers);
        } catch (err) {
            const code = (err as NodeJS.ErrnoException).code ?? '';
            if (essai >= 5 || !['EPERM', 'EACCES', 'EBUSY'].includes(code)) throw err;
            await new Promise(suite => setTimeout(suite, 100 * essai));
        }
    }
}

/**
 * Met en place tous les paquets d'un import, ou aucun. `copie: false` : l'import
 * est bon, mais son filet manque ; `remettreEnPlace` le retentera.
 */
export async function cloreUnImport(paquets: PaquetAClore[]): Promise<{ copie: boolean }> {
    const poses: PaquetAClore[] = [];
    try {
        if (paquets.length === 0) throw new Error('Aucun paquet à enregistrer.');
        for (const { dossierId, textes } of paquets) {
            const dossier = dossierDe(provisoires(), dossierId);
            if (textes.length === 0) throw new Error('Un paquet sans carte ne s’enregistre pas.');
            for (const nom of ['back.webp', ...textes.map((_, i) => `card_${i + 1}.webp`)]) {
                if (!await fs.pathExists(path.join(dossier, nom))) throw new Error(`Image manquante : ${nom}`);
            }
            await fs.writeJson(path.join(dossier, TEXTES), textes);
        }
        for (const paquet of paquets) {
            await deplacer(dossierDe(provisoires(), paquet.dossierId), dossierDe(racine(), paquet.dossierId));
            poses.push(paquet);
        }
    } catch (err) {
        for (const { dossierId } of poses) await fs.remove(dossierDe(racine(), dossierId));
        await abandonnerUnImport(paquets.map(p => p.dossierId));
        throw err;
    }

    try {
        for (const { dossierId } of paquets) await copierDansLeMiroir(dossierId);
        return { copie: true };
    } catch (err) {
        console.error('[Paquets importés] Copie de sauvegarde impossible :', err);
        return { copie: false };
    }
}

export async function abandonnerUnImport(dossierIds: string[]): Promise<void> {
    for (const id of dossierIds) await fs.remove(dossierDe(provisoires(), id));
}

/** Au démarrage : ce qu'un import coupé (panne, fermeture) a laissé. */
export async function balayerLesProvisoires(): Promise<void> {
    await fs.remove(provisoires());
}

async function copierDansLeMiroir(dossierId: string): Promise<void> {
    await fs.copy(dossierDe(racine(), dossierId), dossierDe(miroir(), dossierId));
}

/**
 * Efface les images d'un paquet supprimé, sauf si une fiche les cite encore (la
 * copie d'un pilote partage le dossier de l'original). Rend `true` si elles sont
 * parties. La copie est refaite AVANT : impossible, on n'efface rien.
 */
export async function effacerUnPaquetImporte(dossierId: string, encoreCites: string[]): Promise<boolean> {
    const dossier = dossierDe(racine(), dossierId);
    if (encoreCites.includes(dossierId) || !await fs.pathExists(dossier)) return false;
    await copierDansLeMiroir(dossierId);
    await fs.remove(dossier);
    return true;
}

export async function lireLesTextes(dossierId: string): Promise<string[]> {
    const fichier = path.join(dossierDe(racine(), dossierId), TEXTES);
    return await fs.pathExists(fichier) ? await fs.readJson(fichier) as string[] : [];
}

/**
 * Au démarrage, pour les paquets que la bibliothèque **cite** : rend depuis la
 * copie ce qui a disparu, et refait la copie qui manquait. L'appelant dit qui est
 * cité ; sans cela, un paquet supprimé reviendrait à chaque démarrage.
 */
export async function remettreEnPlace(cites: string[]): Promise<{ remis: string[]; introuvables: string[] }> {
    const bilan = { remis: [] as string[], introuvables: [] as string[] };
    for (const dossierId of new Set(cites)) {
        const dossier = dossierDe(racine(), dossierId);
        const copie = dossierDe(miroir(), dossierId);
        const [ici, laBas] = await Promise.all([dossier, copie].map(async d => await fs.pathExists(d) ? await fs.readdir(d) : []));
        if (ici.length === 0 && laBas.length === 0) {
            bilan.introuvables.push(dossierId);
            continue;
        }
        if (laBas.some(nom => !ici.includes(nom))) {
            await fs.copy(copie, dossier, { overwrite: false });
            bilan.remis.push(dossierId);
        }
        if (ici.some(nom => !laBas.includes(nom))) {
            await fs.copy(dossier, copie, { overwrite: false })
                .catch(err => console.error('[Paquets importés] Copie de sauvegarde impossible :', err));
        }
    }
    return bilan;
}

/** Les images d'un paquet de `cartes` cartes : le dos et chaque face, jamais les textes. */
function imagesAttendues(cartes: number): string[] {
    if (!Number.isInteger(cartes) || cartes < 1 || cartes > 9999) throw new Error('Nombre de cartes invalide.');
    return ['back.webp', ...Array.from({ length: cartes }, (_, i) => `card_${i + 1}.webp`)];
}

/**
 * Copie les images d'un paquet dans un dossier d'archive, **sans `textes.json`** : le
 * texte reste au meneur. Rend leur poids, ou `null` si une image manque partout.
 */
export async function copierPourLArchive(dossierId: string, cartes: number, vers: string): Promise<number | null> {
    const dossier = dossierDe(racine(), dossierId);
    const noms = imagesAttendues(cartes);
    await remettreEnPlace([dossierId]);
    for (const nom of noms) if (!await fs.pathExists(path.join(dossier, nom))) return null;
    let octets = 0;
    await fs.ensureDir(vers);
    for (const nom of noms) {
        await fs.copyFile(path.join(dossier, nom), path.join(vers, nom));
        octets += (await fs.stat(path.join(vers, nom))).size;
    }
    return octets;
}

/**
 * Pose les images d'un paquet venu d'une archive ; rend `true` si le dossier est né ici.
 *
 * ⛔ Ce que ce poste possède déjà passe d'abord, copie de sauvegarde comprise :
 * l'archive n'a pas les textes. Réimporter un pilote purgé sans cela écrirait des
 * textes vides par-dessus leur dernière copie.
 */
export async function poserDepuisUneArchive(
    dossierId: string, cartes: number, lire: (nom: string) => Uint8Array | null,
): Promise<boolean> {
    const dossier = dossierDe(racine(), dossierId);
    const noms = imagesAttendues(cartes);
    const dejaLa = await fs.pathExists(dossier);
    await remettreEnPlace([dossierId]);
    const presents = await fs.pathExists(dossier) ? await fs.readdir(dossier) : [];
    const manquants = noms.filter(nom => !presents.includes(nom));
    if (manquants.length === 0) return !dejaLa;

    const provisoire = dossierDe(provisoires(), dossierId);
    try {
        await fs.emptyDir(provisoire);
        for (const nom of manquants) {
            const octets = lire(nom);
            if (!octets) throw new Error(`Image absente de l'archive : ${nom}`);
            await ecrireUneImage(dossierId, nom, octets);
        }
        if (presents.length === 0) {
            await fs.remove(dossier); // vide, il gênerait le renommage
            await cloreUnImport([{ dossierId, textes: Array.from({ length: cartes }, () => '') }]);
        } else {
            await fs.copy(provisoire, dossier, { overwrite: false });
            await remettreEnPlace([dossierId]); // complète la copie de sauvegarde
        }
        return !dejaLa;
    } finally {
        await abandonnerUnImport([dossierId]);
    }
}

/** Les canaux, réservés à la fenêtre du meneur : le texte des cartes ne doit pas atteindre le hub. */
export function enregistrerLesPaquetsImportes(estLeMeneur: (event: IpcMainInvokeEvent) => boolean): void {
    const exposer = <A extends unknown[], R>(canal: string, geste: (...args: A) => Promise<R>) =>
        ipcMain.handle(canal, (event, ...args) => {
            if (!estLeMeneur(event)) throw new Error('Réservé au poste du meneur.');
            return geste(...args as A);
        });
    exposer('paquets:ouvrir', ouvrirUnImport);
    exposer('paquets:ecrire-image', ecrireUneImage);
    exposer('paquets:clore', cloreUnImport);
    exposer('paquets:abandonner', abandonnerUnImport);
    exposer('paquets:effacer', effacerUnPaquetImporte);
    exposer('paquets:lire-textes', lireLesTextes);
    exposer('paquets:remettre-en-place', remettreEnPlace);
}
