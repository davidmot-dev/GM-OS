import { app, BrowserWindow, ipcMain, dialog, shell, screen, protocol, net, nativeTheme } from 'electron'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import fs from 'fs-extra'
import { verdictDOuverture } from './ouvertureDeFichier'
import http from 'node:http'
import https from 'node:https'
import os from 'node:os';
import dns from 'node:dns';
import { filtrerAstrologieDistante } from '../src/modules/session/logic/astrologiePartagee';
import { caviarderPourLesJoueurs } from '../src/modules/remote/logic/caviardageDesJoueurs';

// Fix pour les échecs de fetch sur Windows vers 127.0.0.1
if (os.platform() === 'win32') {
    dns.setDefaultResultOrder('ipv4first');
}
import log from 'electron-log';

// Set app name explicitly to gm-os-v5 to lock the storage path before any getPath calls
app.name = 'gm-os-v5';

// Configure electron-log
log.transports.file.level = 'info';
log.transports.console.level = 'debug';
log.initialize();
console.log('[Main] Logger initialized at:', log.transports.file.getFile().path);

/**
 * ⛔ **Le profil de données, vérifié à l'exécution — avant tout le reste.**
 *
 * L'appel ci-dessous est **le premier `app.getPath` de `main.ts`** — celui que
 * le test de source surveille. Il pose le verrou à un endroit qu'on peut montrer
 * du doigt, et il ne peut pas être en avance sur `app.name`, posé plus haut.
 *
 * Le 2026-09-11, ce verrou est tombé sur `gm-os-v6` et **l'application a démarré
 * quand même**, sur un profil vide. Elle ne démarre plus : elle nomme le profil
 * au journal à chaque fois, et s'arrête s'il n'est pas celui qu'on attend.
 *
 * ⚠️ `showErrorBox` avant `whenReady` est permis, et il le faut : *un arrêt muet
 * serait un second échec silencieux là où on vient d'en payer un.*
 */
const profilDeDonnees = verdictDuProfil({
    profilVerrouille: app.getPath('userData'),
    profilReel: path.join(app.getPath('appData'), PROFIL_ATTENDU),
    argv: process.argv,
});
if (profilDeDonnees.accepte) {
    log.info(`[Profil] ${profilDeDonnees.motif}`);
} else {
    log.error(`[Profil] ${profilDeDonnees.motif}`);
    console.error(`[Profil] ${profilDeDonnees.motif}`);
    dialog.showErrorBox('GM-OS — profil de données inattendu', profilDeDonnees.motif);
    app.exit(1);
}


interface AIProxyResponse {
    ok: boolean;
    status?: number;
    statusText?: string;
    data: unknown;
}

import { deposerLesIcones, ICONES_DU_SIGNAL } from './ulanziIcones'
import { registerRagHandlers } from './RAGEngine'
import { registerMcpHandlers } from './mcp_bridge'
import { registerObsidianHandlers } from './obsidian_bridge'
import { registerSourisHandlers } from './sourisDesJoueurs'
import { registerPurgeHandlers } from './purgeDesCorpus'
import { registerLivresHandlers } from './cheminsDesLivres'
import { registerNexusHandlers } from './nexus_bridge'
import { registerSecurityHandlers } from './SecurityManager'
import { sessionManager } from './SessionManager'
import { OllamaService } from './OllamaService'
import { SyncServer } from './SyncServer'
import { mediaAccess } from './MediaAccess'
import { registerPairingHandlers, pairingManager } from './PairingManager'
import { registerVerrouHandlers } from './verrouDuMeneur'
import { balayerLesProvisoires, cheminServable, enregistrerLesPaquetsImportes } from './paquetsImportes'
import { registerPupitreHandlers } from './pupitreDuBas'
import { garderLesVuesWeb } from './navigateurIntegre'
import { shouldRejectUnauthorized } from './netTrust'
import { racineDesTables, cheminDUnUnivers, cheminDUneTable } from './cheminDesTables'
import { cheminDUnCalendrier } from './cheminDesCalendriers'
import {
    balayerLesDonnees, dossierDuMiroir as dossierDuMiroirDesDonnees,
    racineDesDonnees, refleterUnFichier,
} from './miroirDesDonnees'
import { lireUneSource, EXTENSIONS_TEXTE, EXTENSIONS_IMAGE } from './lectureDeSource'
import { verdictDeLHote, type FournisseurReseau } from './hotesDesFournisseurs'
import { poserLaCle } from './clesDesFournisseurs'
import { assemblerLeMultipart, estUnCorpsMultipart } from './corpsMultipart'
import { lireLesGuides } from './guidesDuManuel'
import { securityManager } from './SecurityManager'
import { installWindowRelay, relayToOthers, RELAY_PUBLISH_CHANNEL, type RelayTarget } from './WindowRelay'
import { type RelayRole } from './relayPolicy'
import { auditDenied } from './auditLog'
import { TokenLockRegistry, buildUnlockMessage } from './TokenLockRegistry'
import { ecrireSauvegarde, sauvegardesConnues, dossierDesSauvegardes } from './sauvegardeAutomatique'
import { ServeurDesFiches } from './serveurDesFiches'
import { portsDeGmOs } from './portsDeGmOs'
import { racineDuCorpus, appareilsMuets, fichierDeSemence } from './perimetreDeLInstance'
import { verdictDuProfil, PROFIL_ATTENDU } from './gardeDuProfil'
import {
    mediasCopies, copierUnMedia, inscrireAuCatalogue,
    lireLeCatalogue, lireUnMedia, type FicheDeMedia,
} from './miroirDesMedias'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const APP_ROOT = path.join(__dirname, '..')
process.env.APP_ROOT = APP_ROOT

// Global Error Logger for Main Process
const crashLogPath = path.join(APP_ROOT, 'crash.log');
const logError = (error: unknown, type: string) => {
    const timestamp = new Date().toISOString();
    const stack = error instanceof Error ? error.stack : JSON.stringify(error, null, 2);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const logEntry = `[${timestamp}] [${type}] ${errorMessage}\nStack: ${stack}\n${'='.repeat(50)}\n`;
    try {
        fs.appendFileSync(crashLogPath, logEntry);
        console.error(`[Main] ${type} logged to crash.log`);
    } catch (e) {
        console.error('[Main] Failed to write to crash.log:', e);
    }
};

process.on('uncaughtException', (err) => logError(err, 'Uncaught Exception'));
process.on('unhandledRejection', (reason) => logError(reason, 'Unhandled Rejection'));

// Register heavy AI/RAG engine
registerRagHandlers();
// Register MCP Bridge for AI Oracle
registerMcpHandlers();
// Register Obsidian Bridge
registerObsidianHandlers();

// Le verrou de la souris des joueurs — voir `sourisDesJoueurs.ts`.
registerSourisHandlers();
// La purge d'un corpus — elle déplace en quarantaine, elle ne supprime pas.
registerPurgeHandlers();
registerLivresHandlers();
/** L'appel vient-il de la fenêtre du meneur, et non du Hub ou d'un projecteur ? */
const vientDuMeneur = (event: Electron.IpcMainInvokeEvent) => !!win && !win.isDestroyed() && event.sender === win.webContents;
// Register Nexus-OS Bridge (Campaign Portability)
registerNexusHandlers(vientDuMeneur);
// Register native Keychain Security
registerSecurityHandlers();
// Register Ollama Local AI Service
OllamaService.registerHandlers();
// Register pairing secret handlers (QR d'appairage des rôles privilégiés)
registerPairingHandlers();
// Le code du meneur de la tablette de la table (Fire HD 8, § 256, T14)
registerVerrouHandlers();
// Deck-OS : les images des paquets importés (§ 381), au poste du meneur seulement
enregistrerLesPaquetsImportes(vientDuMeneur);

// Register gmos protocol as privileged
protocol.registerSchemesAsPrivileged([
    { scheme: 'gmos', privileges: { standard: true, secure: true, supportFetchAPI: true, bypassCSP: true, stream: true } }
]);

// NOTE: `ignore-certificate-errors` a été retiré ici. Il avait été posé pour le pont
// Philips Hue, mais Hue ne passe jamais par la pile réseau de Chromium dans l'app :
// HueEngine privilégie l'IPC `light:request`, qui fait un https.request côté Node.
// Le switch désactivait donc TLS pour tout le rendu sans servir son objectif.
// La tolérance aux certificats auto-signés est désormais accordée hôte par hôte,
// aux seules adresses privées — voir netTrust.ts.

// 🚧 Use ['ENV_NAME'] avoid vite:define dev replacement
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = __dirname
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null
let syncServer: SyncServer | null = null;
let serveurDesFiches: ServeurDesFiches | null = null;
/*
  **Les deux ports, lus dans l'environnement au démarrage.**

  `GMOS_PORT_SYNC` et `GMOS_PORT_FICHES` — voir `portsDeGmOs.ts` pour les défauts
  et ce qui arrive à une valeur illisible. Rendus réglables pour que plusieurs
  instances puissent tourner ensemble, ce que demandent les tests de bout en
  bout. ⚠️ *Sans variable, rien ne bouge : 3001 et 3002, comme toujours.*
*/
const PORTS = portsDeGmOs(process.env);
const REMOTE_PORT = PORTS.sync;
const TEMP_MEDIA_DIR = path.join(app.getPath('userData'), 'temp-media');

// Marque le contenu courant de temp-media. Le dossier étant vidé au démarrage,
// une nouvelle valeur signale au renderer que ce qu'il croyait déposé n'existe
// plus. Voir remote:get-connection-info.
const MEDIA_EPOCH = `${Date.now()}`;

// Périmètre des fichiers que le SyncServer accepte d'exposer sur le réseau local.
mediaAccess.init(APP_ROOT, TEMP_MEDIA_DIR);

/*
  **Le pupitre de l'écran du bas** — la télécommande du meneur, ouverte par
  GM-OS sur la dalle tactile du Zenbook Duo (2026-09-25). Un client comme la
  tablette : voir `pupitreDuBas.ts`.
*/
/* La garde des <webview> : posée avant toute fenêtre. Voir `navigateurIntegre.ts`. */
garderLesVuesWeb(app);

registerPupitreHandlers({
    fenetreMJ: () => win,
    devUrl: VITE_DEV_SERVER_URL,
    portDuSync: REMOTE_PORT,
    secret: () => pairingManager.getSecret(),
});

function createWindow() {
    win = new BrowserWindow({
        width: 1200,
        height: 800,
        backgroundColor: '#000000',
        icon: path.join(process.env.VITE_PUBLIC || '', 'electron-vite.svg'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.mjs'),
            sandbox: false,
            // SECURITY NOTE: webSecurity is currently false to allow legacy file:// access.
            // Switch to TRUE once you've verified that all media loads via gmos:// protocol.
            webSecurity: true,
            /*
              **La fenêtre du meneur ne doit jamais être ralentie en arrière-plan.**
              Posé le 2026-09-03, en cherchant pourquoi la voix se coupe.

              Chromium ralentit minuteurs et rendu d'une fenêtre reléguée — c'est
              exactement ce qui arrive à celle du meneur dès qu'on clique sur une
              fenêtre de projection. Or elle porte des boucles qui DÉCIDENT :
              la porte du micro, le relâchement du ducking, la lumière qui suit
              la voix. *Le son continuait de couler, seule la décision
              s'arrêtait* — porte figée, ambiance qui restait baissée après la
              dernière phrase.
            */
            backgroundThrottling: false,
            /*
              **La page intégrée du navigateur web** (refonte, L6 — choix de
              David, 2026-10-03). Seule la fenêtre du meneur la reçoit ; ce
              qu'une page web a le droit d'y faire se décide dans
              `navigateurIntegre.ts` — rien de GM-OS ne lui parvient.
            */
            webviewTag: true,
        },
    })

    // Test active push message to Renderer-process.
    win.webContents.on('did-finish-load', () => {
        win?.webContents.send('main-process-message', (new Date).toLocaleString())
    })

    // La croix de la fenêtre : l'autre porte de sortie, celle qui ne passe pas
    // par `before-quit`. Voir le bloc de la sauvegarde de sortie, plus bas.
    win.on('close', (event) => {
        if (sortieDejaTraitee || !leRenduRepond()) return;
        event.preventDefault();
        sauvegarderAvantDeSortir(() => win?.close());
    })

    /*
      **Les DevTools ne s'ouvrent plus au démarrage** — David, 2026-09-30 :
      *« j'ouvrirai les DevTools quand c'est nécessaire »*. Leur fenêtre
      détachée gênait les captures. Ctrl+Maj+I, ou View › Toggle Developer
      Tools (le menu par défaut d'Electron), les ouvre à la demande.
    */

    if (VITE_DEV_SERVER_URL) {
        win.loadURL(VITE_DEV_SERVER_URL)
    } else {
        win.loadFile(path.join(RENDERER_DIST, 'index.html'))
    }

    // Initialize Nexus Sync Engine
    syncServer = new SyncServer(win, REMOTE_PORT, TEMP_MEDIA_DIR);
    syncServer.start();

    /*
      **Les fiches ont leur propre port, et c'est le sujet.**

      Sur l'écran du meneur, la fiche est isolée parce que `gmos://` est une autre
      origine que le cockpit. La servir depuis le `SyncServer` la mettrait sur
      **l'origine du Player Hub**, avec accès à son stockage — pour un fichier
      HTML que GM-OS n'écrit pas et ne relit pas. Un port distinct rend la même
      séparation aux tablettes.
    */
    serveurDesFiches = new ServeurDesFiches(racineDuCorpus(process.env, APP_ROOT), PORTS.fiches);
    serveurDesFiches.start();
}

// --- Session Management Handlers ---
const SESSIONS_DIR = path.join(process.env.APP_ROOT || '', 'sessions');

ipcMain.handle('save-session', async (_event, data) => {
    await fs.ensureDir(SESSIONS_DIR);
    const { filePath } = await dialog.showSaveDialog({
        title: 'Sauvegarder la Session GM-OS',
        defaultPath: path.join(SESSIONS_DIR, 'gmos-session.json'),
        filters: [{ name: 'GM-OS Session', extensions: ['json'] }]
    });
 
    if (filePath) {
        await fs.writeJson(filePath, data, { spaces: 2 });
        return true;
    }
    return false;
});
 
ipcMain.handle('load-session', async () => {
    await fs.ensureDir(SESSIONS_DIR);
    const { filePaths } = await dialog.showOpenDialog({
        title: 'Charger une Session GM-OS',
        defaultPath: SESSIONS_DIR,
        filters: [{ name: 'GM-OS Session', extensions: ['json'] }],
        properties: ['openFile']
    });
 
    if (filePaths && filePaths.length > 0) {
        return await fs.readJson(filePaths[0]);
    }
    return null;
});

// --- NPC OS Handlers ---
ipcMain.handle('npc:list-databases', async (_event, category: string) => {
    const appRoot = process.env.APP_ROOT || '';
    const dbPath = path.join(appRoot, 'databases', category);
    if (await fs.pathExists(dbPath)) {
        const files = await fs.readdir(dbPath);
        return files.filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
    }
    return [];
});

ipcMain.handle('npc:load-database', async (_event, category: string, name: string) => {
    const appRoot = process.env.APP_ROOT || '';
    const filePath = path.join(appRoot, 'databases', category, `${name}.json`);
    if (await fs.pathExists(filePath)) {
        return await fs.readJson(filePath);
    }
    return null;
});

// --- Table OS Handlers ---
/*
  ─────────────────────────────────────────────────────────────────────────────
  TABLE-OS — LES ORACLES DE `databases/tables/`
  ─────────────────────────────────────────────────────────────────────────────

  ⛔ **Ces trois lecteurs joignaient `universe` et `tableName` tels quels**, et
  ces deux chaînes viennent du renderer : un `..` sortait du dossier. C'était
  déjà une fuite en lecture, et c'est devenu intenable le jour où l'Atelier des
  tables a reçu le droit d'écrire — *on ne branche pas une écriture sur un chemin
  qu'on ne contient pas*. Le confinement vit dans `cheminDesTables.ts`, éprouvé à
  part.
*/
ipcMain.handle('tables:list-universes', async () => {
    const tablesPath = racineDesTables(process.env.APP_ROOT || '');
    if (await fs.pathExists(tablesPath)) {
        const dirs = await fs.readdir(tablesPath, { withFileTypes: true });
        return dirs.filter(d => d.isDirectory()).map(d => d.name);
    }
    return [];
});

ipcMain.handle('tables:list-tables', async (_event, universe: string) => {
    const dbPath = cheminDUnUnivers(process.env.APP_ROOT || '', universe);
    if (dbPath && await fs.pathExists(dbPath)) {
        const files = await fs.readdir(dbPath);
        return files.filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
    }
    return [];
});

ipcMain.handle('tables:load-table', async (_event, universe: string, tableName: string) => {
    const filePath = cheminDUneTable(process.env.APP_ROOT || '', universe, tableName);
    if (filePath && await fs.pathExists(filePath)) {
        return await fs.readJson(filePath);
    }
    return null;
});

/**
 * **Écrire une table.** Le dossier de l'univers est créé au besoin : créer un
 * univers, c'est y déposer sa première table.
 *
 * ⚠️ **Le contenu n'est pas contrôlé ici.** `controlerLaTable` vit côté écran,
 * où il peut *montrer* ce qui cloche ; refuser en silence dans le processus
 * principal laisserait le meneur devant un bouton qui ne fait rien. La garde du
 * dépôt, elle, refuse à la relecture ce qui aurait échappé aux deux.
 *
 * Rend `{ ok, chemin }` ou `{ ok: false, motif }` — *un booléen nu ne dirait pas
 * si le refus vient du chemin ou du disque.*
 */
/**
 * **Un fichier de `databases/` vient d'être écrit : le miroir le reprend.**
 *
 * *Demandé par David le 2026-09-15 : « rajoute la database dans une
 * sauvegarde ».*
 *
 * ⛔ **Pourquoi ici et pas dans la sauvegarde automatique.** Celle-ci part deux
 * minutes après un **changement d'état de session** ; écrire une table ne touche
 * aucun magasin, donc elle ne serait **jamais partie**. *Un filet qui ne se
 * déclenche pas est pire qu'un filet absent : on croit l'avoir.*
 *
 * ⚠️ **Le miroir ne doit jamais faire échouer l'écriture qu'il suit.** Une
 * copie impossible — disque plein, dossier verrouillé — se consigne et se tait :
 * *perdre la sauvegarde d'une table est un incident ; perdre la table parce que
 * sa sauvegarde a levé en serait un bien pire.*
 */
async function refleterDansLeMiroir(chemin: string): Promise<void> {
    try {
        const racine = racineDesDonnees(process.env.APP_ROOT || '');
        const relatif = path.relative(racine, chemin);
        await refleterUnFichier(racine, dossierDuMiroirDesDonnees(), relatif);
    } catch (err) {
        console.error('[Miroir] reflet impossible :', chemin, err);
    }
}

ipcMain.handle('tables:save-table', async (_event, universe: string, tableName: string, data: unknown) => {
    const filePath = cheminDUneTable(process.env.APP_ROOT || '', universe, tableName);
    if (!filePath) return { ok: false, motif: 'chemin-refuse' };
    if (!data || typeof data !== 'object') return { ok: false, motif: 'contenu-vide' };

    try {
        await fs.ensureDir(path.dirname(filePath));
        // Indenté à quatre espaces, comme les 46 tables déjà en place : une
        // réécriture ne doit pas faire d'un fichier relu un fichier remanié.
        await fs.writeJson(filePath, data, { spaces: 4 });
        await refleterDansLeMiroir(filePath);
        return { ok: true, chemin: filePath };
    } catch (err) {
        console.error('[Tables] écriture impossible :', filePath, err);
        return { ok: false, motif: 'ecriture-impossible' };
    }
});

/**
 * **Ouvrir un fichier pour l'import de l'Atelier.**
 *
 * Un seul dialogue pour les cinq formes que David a demandées : JSON, Markdown,
 * texte, PDF et image. Ce qui en sort est du **texte** ou une **image en
 * base64** — `lectureDeSource` ne comprend rien aux tables, et c'est l'écran qui
 * décide ensuite.
 *
 * ⚠️ **Le chemin vient du dialogue système, jamais du renderer.** C'est ce qui
 * dispense du confinement de `cheminDesTables` : le meneur a désigné ce fichier
 * à la souris. *Mais il faut que ce soit vrai* — d'où l'absence totale de
 * paramètre de chemin sur ce canal.
 */
ipcMain.handle('tables:ouvrir-une-source', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        title: 'Importer une table',
        properties: ['openFile'],
        filters: [
            { name: 'Tout ce qui se lit', extensions: [...EXTENSIONS_TEXTE, 'pdf', ...EXTENSIONS_IMAGE] },
            { name: 'Table JSON', extensions: ['json'] },
            { name: 'Texte et Markdown', extensions: ['md', 'markdown', 'txt', 'csv', 'tsv'] },
            { name: 'PDF', extensions: ['pdf'] },
            { name: 'Image', extensions: EXTENSIONS_IMAGE },
        ],
    });

    if (!filePaths || filePaths.length === 0) return null;
    return await lireUneSource(filePaths[0]);
});

/** Supprimer une table. Un fichier déjà absent n'est pas une erreur. */
ipcMain.handle('tables:delete-table', async (_event, universe: string, tableName: string) => {
    const filePath = cheminDUneTable(process.env.APP_ROOT || '', universe, tableName);
    if (!filePath) return { ok: false, motif: 'chemin-refuse' };

    try {
        await fs.remove(filePath);
        return { ok: true };
    } catch (err) {
        console.error('[Tables] suppression impossible :', filePath, err);
        return { ok: false, motif: 'suppression-impossible' };
    }
});

// --- Clock OS Handlers ---
ipcMain.handle('clock:list-calendars', async () => {
    const appRoot = process.env.APP_ROOT || '';
    const calendarPath = path.join(appRoot, 'databases', 'calendars');
    if (await fs.pathExists(calendarPath)) {
        const files = await fs.readdir(calendarPath);
        return files.filter(f => f.endsWith('.json')).map(f => f.replace('.json', ''));
    }
    return [];
});

/*
  ⛔ **Le chemin était composé à la main avec un `id` venu du renderer.**
  `../../package` remontait hors du dossier. C'était une fuite en lecture tant
  que personne n'écrivait ; l'Atelier écrit désormais, donc on contient les deux
  côtés — voir `cheminDesCalendriers.ts`.
*/
ipcMain.handle('clock:load-calendar', async (_event, id: string) => {
    const filePath = cheminDUnCalendrier(process.env.APP_ROOT || '', id);
    if (filePath && await fs.pathExists(filePath)) {
        return await fs.readJson(filePath);
    }
    return null;
});

/**
 * **Enregistrer un calendrier depuis l'Atelier.**
 *
 * ⚠️ **Le contrôle de forme n'est PAS ici** : il vit dans
 * `modules/clock/logic/formeDuCalendrier.ts`, pur et éprouvé, et l'Atelier
 * refuse d'enregistrer un calendrier fautif. Ce canal ne garde que ce qu'il est
 * seul à pouvoir garder : **le chemin**. *Recopier le contrôle ici en ferait une
 * seconde définition, et c'est exactement le motif que ce projet paie le plus
 * cher.*
 */
ipcMain.handle('clock:save-calendar', async (_event, id: string, data: unknown) => {
    const filePath = cheminDUnCalendrier(process.env.APP_ROOT || '', id);
    if (!filePath) return { ok: false, motif: 'chemin-refuse' };
    if (!data || typeof data !== 'object') return { ok: false, motif: 'contenu-vide' };

    try {
        await fs.ensureDir(path.dirname(filePath));
        // Indenté à quatre espaces, comme `harptos.json` : une réécriture ne doit
        // pas faire d'un fichier relu un fichier remanié.
        await fs.writeJson(filePath, data, { spaces: 4 });
        await refleterDansLeMiroir(filePath);
        return { ok: true, chemin: filePath };
    } catch (err) {
        console.error('[Clock-OS] écriture impossible :', filePath, err);
        return { ok: false, motif: 'ecriture-impossible' };
    }
});

ipcMain.handle('clock:delete-calendar', async (_event, id: string) => {
    const filePath = cheminDUnCalendrier(process.env.APP_ROOT || '', id);
    if (!filePath) return { ok: false, motif: 'chemin-refuse' };

    try {
        await fs.remove(filePath);
        return { ok: true };
    } catch (err) {
        console.error('[Clock-OS] suppression impossible :', filePath, err);
        return { ok: false, motif: 'suppression-impossible' };
    }
});

// --- Web OS Handlers ---
ipcMain.on('web:open-external', (_event, url: string) => {
    shell.openExternal(url);
});

ipcMain.handle('web:save-list', async (_event, data: unknown) => {
    const { filePath } = await dialog.showSaveDialog({
        title: 'Exporter les marque-pages',
        defaultPath: path.join(app.getPath('documents') || '', 'web-os-bookmarks.json'),
        filters: [{ name: 'JSON', extensions: ['json'] }]
    });

    if (filePath) {
        await fs.writeJson(filePath, data, { spaces: 2 });
        return true;
    }
    return false;
});

ipcMain.handle('web:load-list', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        title: 'Importer des marque-pages',
        filters: [{ name: 'JSON', extensions: ['json'] }],
        properties: ['openFile']
    });

    if (filePaths && filePaths.length > 0) {
        return await fs.readJson(filePaths[0]);
    }
    return null;
});

// --- Sound OS Handlers ---
ipcMain.handle('sound:load-audios', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        title: 'Sélectionner des effets sonores',
        filters: [{ name: 'Audio', extensions: ['mp3', 'wav', 'ogg'] }],
        properties: ['openFile', 'multiSelections']
    });
    // Le MJ a choisi ces fichiers : leur dossier devient servable aux tablettes.
    mediaAccess.allowFiles(filePaths);
    return filePaths;
});

ipcMain.handle('tactical:list-sounds', async () => {
    try {
        const tacticalPath = path.join(process.env.VITE_PUBLIC || '', 'assets/sounds/tactical');
        if (await fs.pathExists(tacticalPath)) {
            const files = await fs.readdir(tacticalPath);
            return files.filter(f => f.match(/\.(mp3|wav|ogg|m4a)$/i));
        }
    } catch (error) {
        console.error('[Main] Error listing tactical sounds:', error);
    }
    return [];
});

// --- Logging Handlers ---
ipcMain.on('log:message', (_event, level: string, message: string, ...args: unknown[]) => {
    switch (level) {
        case 'info': log.info('[Renderer]', message, ...args); break;
        case 'warn': log.warn('[Renderer]', message, ...args); break;
        case 'error': log.error('[Renderer]', message, ...args); break;
        case 'debug': log.debug('[Renderer]', message, ...args); break;
        default: log.info('[Renderer]', message, ...args);
    }
});

// --- Light OS Handlers ---
/**
 * Relais HTTP vers le matériel du réseau local.
 *
 * **Il ne sert plus seulement au Light OS.** L'afficheur Ulanzi passe par le
 * même chemin — en écrire un second aurait donné deux relais à tenir, et le
 * motif des « plusieurs écrivains » a déjà coûté assez cher à ce projet.
 *
 * `headers` a été ajouté le 2026-08-23 : **AWTRIX exige
 * `Content-Type: application/json` et refuse la requête EN SILENCE sans lui** —
 * pas d'erreur, pas de refus visible, l'application n'apparaît simplement
 * jamais. Le pont Hue, lui, s'en passait ; d'où l'oubli, et d'où le paramètre
 * facultatif qui ne change rien aux appels existants.
 */
/**
 * **Le seul envoi binaire vers l'afficheur** — les icônes animées du signal.
 *
 * Il ne passe pas par `light:request`, qui sérialise son corps en JSON : un GIF
 * n'y survivrait pas. Les fichiers sont lus dans `VITE_PUBLIC`, donc `public/`
 * en développement et `dist/` une fois empaqueté.
 *
 * Ne dépose que ce qui manque, et les icônes **restent sur l'appareil** —
 * décision de David le 2026-08-31 : elles vivent en flash, ne s'affichent pas
 * d'elles-mêmes, et les redéposer chaque séance coûterait huit envois pour rien.
 *
 * ⚠️ **Un appareil injoignable rend « tout manque », et non « tout va bien ».**
 * C'est ce qui fait retenter la veille du battement : le soir du 2026-08-31, le
 * dossier `/ICONS` s'était vidé et rien ne s'en apercevait plus.
 */
ipcMain.handle('ulanzi:deposer-icones', async (_event, hote: string) => {
    /* Appareils muets : on répond comme un dépôt qui n'avait rien à faire. */
    if (appareilsMuets(process.env)) return { deposees: [], manquantes: [] };

    const dossier = path.join(process.env.VITE_PUBLIC || '', 'ulanzi');
    try {
        return await deposerLesIcones(hote, dossier);
    } catch (e) {
        // Un échec ne remonte pas à l'écran : sans icône le widget montre un
        // cadre vide, ce qui se voit, et le meneur n'y peut rien sur le moment.
        log.warn('[Ulanzi] dépôt des icônes impossible :', e);
        return { deposees: [], manquantes: ICONES_DU_SIGNAL };
    }
});

ipcMain.handle('light:request', async (_event, url: string, method: string, body?: unknown, headers?: Record<string, string>) => {
    /*
      ⛔ **Le seul interrupteur qui protège la pièce.**

      Hue ET Ulanzi passent par ici — `appBridge.ulanzi` retombe sur
      `appBridge.light`. Sans cette garde, un test qui traverse Light-OS allume
      les lampes du salon : *un effet qu'aucune assertion ne peut annuler.*

      On répond `null`, ce que ce handler produit déjà pour un corps vide : le
      mode muet parle comme un appareil qui n'a rien à dire, **pas comme une
      panne**. Une exception, elle, remonterait à l'écran du meneur.
    */
    if (appareilsMuets(process.env)) return null;

    return new Promise((resolve, reject) => {
        try {
            const parsedUrl = new URL(url);
            const lib = parsedUrl.protocol === 'https:' ? https : http;

            /*
              **`Content-Length` n'est pas facultatif ici.** Sans lui, Node bascule
              en `Transfer-Encoding: chunked` — et le serveur web de l'ESP32
              d'AWTRIX **raccroche sans répondre** (`socket hang up`). Mesuré le
              2026-08-23 : la même requête passe en 200 avec l'en-tête, échoue
              sans. Le pont Hue tolérait le chunked, d'où quinze mois sans que le
              défaut se voie.

              *Un relais partagé hérite des tolérances de son premier client.*
            */
            const charge = body !== undefined && body !== null ? JSON.stringify(body) : null;
            const enTetes: Record<string, string> = { ...(headers ?? {}) };
            if (charge !== null && !Object.keys(enTetes).some(k => k.toLowerCase() === 'content-length')) {
                enTetes['Content-Length'] = String(Buffer.byteLength(charge));
            }

            const options: https.RequestOptions = {
                method,
                headers: Object.keys(enTetes).length ? enTetes : undefined,
                // Le pont Hue s'annonce avec un certificat auto-signé, mais ce
                // handler accepte n'importe quelle URL venant du rendu : la
                // tolérance ne vaut que pour le réseau local.
                rejectUnauthorized: shouldRejectUnauthorized(parsedUrl),
                timeout: 5000 // 5 seconds timeout
            };

            const req = lib.request(parsedUrl, options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const parsed = data ? JSON.parse(data) : null;
                        resolve(parsed);
                    } catch {
                        // Some endpoints might return empty string
                        resolve(data);
                    }
                });
            });

            req.on('error', (err) => {
                console.error(`[Light OS] Node request error for ${url}:`, err.message);
                reject(err);
            });

            req.on('timeout', () => {
                req.destroy();
                reject(new Error('Request timed out'));
            });

            // On écrit la charge déjà sérialisée : la re-sérialiser risquerait de
            // produire un corps dont la longueur ne serait plus celle annoncée.
            if (charge !== null) {
                req.write(charge);
            }
            req.end();

        } catch (error: unknown) {
            console.error(`[Light OS] Request setup failed for ${url}:`, error);
            reject(error);
        }
    });
});

// --- Image OS Handlers ---
const projectorWindows = new Map<string, BrowserWindow>();
const currentDisplayPaths = new Map<string, string[]>();
let hubWindow: BrowserWindow | null = null;

ipcMain.handle('image:get-displays', () => {
    const displays = screen.getAllDisplays();
    return displays.map((d, index) => ({
        id: d.id.toString(),
        bounds: d.bounds,
        label: `Moniteur ${index + 1}`
    }));
});

/**
 * **Le titre affiché en ce moment sur chaque écran.**
 *
 * *Défaut trouvé par David le 2026-09-02 : « le texte du Titre n'apparaît
 * parfois pas tout de suite ».*
 *
 * Le « parfois » avait une cause exacte : quand une séquence projette une image
 * sur un moniteur qui n'affichait rien, la fenêtre de projection **vient d'être
 * créée**. L'image, elle, attend `did-finish-load` avant d'être envoyée ; le
 * titre partait dans la foulée, vers un rendu qui n'existait pas encore, et
 * `webContents.send` ne garde rien. *Un message émis avant que la fenêtre ne
 * sache écouter est un message perdu, pas un message en retard.*
 *
 * On garde donc le dernier titre vivant, comme `currentDisplayPaths` garde la
 * dernière image, et chaque écran le réclame en arrivant. **Le pendant exact du
 * choix de conception du canal : on diffuse puis on filtre, pour qu'une fenêtre
 * qui s'ouvre en retard n'ait pas à être connue de l'émetteur.**
 */
const titresCourants = new Map<string, { charge: string; expireA: number | null }>();

/** Un titre à durée est vivant tant que sa tenue et son fondu de sortie durent. */
function titreVivant(cible: string): string | null {
    const titre = titresCourants.get(cible);
    if (!titre) return null;
    if (titre.expireA !== null && Date.now() > titre.expireA) {
        titresCourants.delete(cible);
        return null;
    }
    return titre.charge;
}

/**
 * Un écran qui vient de s'ouvrir demande ce qu'il devrait afficher.
 *
 * Rien à répondre est le cas courant : aucun titre en cours, ou le sien est
 * pour un autre écran. *Le silence est une réponse juste ; c'est même la
 * réponse la plus fréquente.*
 */
ipcMain.on('image:request-current-title', (event, cible: string) => {
    const charge = titreVivant(cible);
    if (charge) event.sender.send('image:sync-hub-data', 'titre', charge);
});

ipcMain.on('image:sync-hub-data', (_event, type: string, imagePath: string) => {
    /*
      **On retient le titre avant de le diffuser** : un texte vide RETIRE le
      titre — c'est le geste d'effacement du storyboard —, donc il efface aussi
      la mémoire au lieu de s'y écrire.
    */
    if (type === 'titre') {
        try {
            const titre = JSON.parse(imagePath) as {
                cible?: string; texte?: string; fondu?: number; duree?: number | null;
            };
            if (typeof titre?.cible === 'string') {
                if (titre.texte) {
                    const fondu = Number(titre.fondu) || 0;
                    titresCourants.set(titre.cible, {
                        charge: imagePath,
                        expireA: titre.duree
                            ? Date.now() + (Number(titre.duree) + fondu) * 1000
                            : null,
                    });
                } else {
                    titresCourants.delete(titre.cible);
                }
            }
        } catch {
            // Un titre illisible ne doit pas empêcher la diffusion du message.
        }
    }

    // Broadcast to Hub and all projectors
    if (hubWindow && !hubWindow.isDestroyed()) {
        hubWindow.webContents.send('image:sync-hub-data', type, imagePath);
    }
    for (const [, projWin] of projectorWindows) {
        if (!projWin.isDestroyed()) {
            projWin.webContents.send('image:sync-hub-data', type, imagePath);
        }
    }

    // NEW: Broadcast to WebSockets for Tablet/Remote devices (via SyncServer)
    if (win && !win.isDestroyed()) {
        const action = { 
            type: 'hub-projection', 
            payload: { type, data: imagePath } 
        };
        ipcMain.emit('remote:broadcast-ui-action', null, action);
    }
});

ipcMain.on('remote:broadcast-sync', (_event, data, role?: string) => {
    /*
      **La fenêtre Hub et les projecteurs sont à la table, devant les joueurs**
      (S5 de l'audit du 2026-10-22). Ils recevaient CHAQUE diffusion, y compris
      les copies adressées au meneur et à sa tablette, non caviardées. Ces
      copies-là ne leur sont plus transmises — la copie des joueurs suit
      toujours —, et tout ce qui passe est caviardé comme pour une tablette.
    */
    if (role === 'remote' || role === 'gm') return;
    // R7 : les fenêtres projetées n'ont pas de personnage identifié.
    const publicData = caviarderPourLesJoueurs(filtrerAstrologieDistante(data, null), null);
    if (hubWindow && !hubWindow.isDestroyed()) {
        hubWindow.webContents.send('remote:broadcast-sync', publicData);
    }
    for (const [, projWin] of projectorWindows) {
        if (!projWin.isDestroyed()) {
            projWin.webContents.send('remote:broadcast-sync', publicData);
        }
    }
});

ipcMain.on('session:launch-hub-window', (_event, mode = 'hub') => {
    console.log(`[Main] session:launch-hub-window received (mode: ${mode})`);
    if (hubWindow && !hubWindow.isDestroyed()) {
        console.log('[Main] Hub window already exists, restoring and focusing...');
        if (hubWindow.isMinimized()) hubWindow.restore();
        hubWindow.show();
        hubWindow.focus();
        return;
    }

    console.log(`[Main] Creating new ${mode} window...`);
    const displays = screen.getAllDisplays();
    // Default to a secondary display if available, else primary
    const targetDisplay = displays.length > 1 ? displays[1] : displays[0];

    hubWindow = new BrowserWindow({
        x: targetDisplay.bounds.x + 50,
        y: targetDisplay.bounds.y + 50,
        width: mode === 'tablet' ? 1024 : 1280,
        height: mode === 'tablet' ? 768 : 720,
        frame: true, // Allow GM to move it around or fullscreen it manually
        webPreferences: {
            preload: path.join(__dirname, 'preload.mjs'),
            sandbox: false,
            webSecurity: true,
        },
        backgroundColor: '#000000',
    });

    if (VITE_DEV_SERVER_URL) {
        hubWindow.loadURL(`${VITE_DEV_SERVER_URL}?window=${mode}`);
    } else {
        hubWindow.loadFile(path.join(RENDERER_DIST, 'index.html'), { query: { window: mode } });
    }

    hubWindow.on('closed', () => {
        console.log(`[Main] ${mode} window closed`);
        hubWindow = null;
    });
});

ipcMain.on('image:launch-display', (_event, paths: string[], target: string) => {
    console.log(`[Image OS] Launch Display -> Target: ${target}, Paths:`, paths);
    currentDisplayPaths.set(target, paths);

    if (target === 'hub') {
        // Just trigger the sync logic for local hub window if any
        if (hubWindow && !hubWindow.isDestroyed()) {
            hubWindow.webContents.send('image:update-display', paths);
        }
        return;
    }

    const displays = screen.getAllDisplays();
    const targetDisplay = displays.find(d => d.id.toString() === target);

    if (!targetDisplay) {
        console.error(`[Image OS] Target display ${target} not found.`);
        return;
    }

    if (paths && paths.length === 0) {
        // Blackout case: closing the projector window
        const projWin = projectorWindows.get(target);
        if (projWin && !projWin.isDestroyed()) {
            projWin.close();
        }
        projectorWindows.delete(target);
        return;
    }

    let projWin = projectorWindows.get(target);

    if (!projWin || projWin.isDestroyed()) {
        // Create new window on target display
        projWin = new BrowserWindow({
            x: targetDisplay.bounds.x,
            y: targetDisplay.bounds.y,
            fullscreen: true, // We want the projector to be fullscreen on that display
            frame: false,
            webPreferences: {
                preload: path.join(__dirname, 'preload.mjs'),
                sandbox: false,
                webSecurity: true,
            },
            backgroundColor: '#000000',
        });

        projectorWindows.set(target, projWin);

        projWin.on('closed', () => {
            projectorWindows.delete(target);
        });

        // Load the projector route
        if (VITE_DEV_SERVER_URL) {
            projWin.loadURL(`${VITE_DEV_SERVER_URL}?window=projector&displayId=${target}`);
        } else {
            projWin.loadFile(path.join(RENDERER_DIST, 'index.html'), { query: { window: 'projector', displayId: target } });
        }

        // Wait for finish load before sending image
        projWin.webContents.on('did-finish-load', () => {
            projWin?.webContents.send('image:update-display', paths);
        });
    } else {
        // Window already exists, just update image
        projWin.webContents.send('image:update-display', paths);
    }
});

ipcMain.on('image:request-current-display', (event, target: string) => {
    const paths = currentDisplayPaths.get(target);
    if (paths && paths.length > 0) {
        event.sender.send('image:update-display', paths);
    }
});


ipcMain.on('image:close-all-displays', () => {
    console.log('[Image OS] Close All Displays');
    for (const [, projWin] of projectorWindows) {
        if (!projWin.isDestroyed()) {
            projWin.close();
        }
    }
    projectorWindows.clear();
});

// --- Local IP Helper ---
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        const networkInterface = interfaces[name];
        if (!networkInterface) continue;
        
        for (const iface of networkInterface) {
            // family can be 'IPv4' or 4 depending on node version
            if ((iface.family === 'IPv4' || (iface.family as unknown as number) === 4) && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

ipcMain.handle('remote:get-connection-info', () => {
    // En développement, on retourne le port de Vite (5173) pour avoir le Hot-Reloading
    // En production, on retourne le port du SyncServer (3001) qui sert le dossier dist/
    const devPort = VITE_DEV_SERVER_URL ? new URL(VITE_DEV_SERVER_URL).port : null;
    return {
        ip: getLocalIP(),
        // Port pour charger l'application sur la tablette.
        port: devPort ? parseInt(devPort, 10) : REMOTE_PORT,
        // Port du proxy média : toujours celui du SyncServer, jamais celui de
        // Vite, qui ne sert ni /media/ ni /temp/ et répond son index.html à leur
        // place — une image qui arrive en text/html ne s'affiche pas.
        mediaPort: REMOTE_PORT,
        // Port des fiches. Volontairement DIFFÉRENT du port applicatif : c'est
        // cette différence qui isole la fiche du stockage du Player Hub.
        fichesPort: PORTS.fiches,
        // Identifie le contenu courant de temp-media, vidé à chaque démarrage.
        // Le renderer mémorise les médias qu'il y a déposés ; si cette valeur
        // change, sa mémoire ne vaut plus rien et il doit redéposer, sans quoi
        // il publie des références vers des fichiers effacés.
        mediaEpoch: MEDIA_EPOCH
    };
});

ipcMain.on('remote:request-client-sync', (event) => {
    event.reply('remote:sync-clients', sessionManager.getAllClients());
});

ipcMain.on('remote:clear-disconnected', (event) => {
    console.log('[Remote] MJ requested clearing of non-active clients');
    sessionManager.clearDisconnected();
    event.reply('remote:sync-clients', sessionManager.getAllClients());
});

// --- AI RAG Handlers ---
// AI handlers are now managed in RAGEngine.ts

ipcMain.handle('ai:proxy-request', async (
    _event,
    url: string,
    method: string,
    headers: Record<string, string>,
    body: unknown,
    fournisseur: FournisseurReseau,
): Promise<AIProxyResponse> => {
    /*
      **L'appariement clé ↔ hôte, avant qu'un seul octet ne parte.**

      Les en-têtes portent les clés d'API — et Gemini met la sienne dans l'URL,
      ce qui la livrerait aux journaux du serveur d'en face à la moindre erreur
      d'hôte. L'appelant déclare donc pour quel fournisseur il parle, et
      `hotesDesFournisseurs` dit si cet hôte lui est ouvert.

      Le refus emprunte la forme d'une réponse ratée plutôt qu'une exception :
      les neuf appelants lisent déjà `ok` et `statusText`, et un refus qui
      remonte sous le même visage qu'une panne réseau se voit à l'écran au lieu
      de disparaître dans un `catch`.
    */
    const verdict = verdictDeLHote(fournisseur, url);
    if (!verdict.admis) {
        auditDenied(`[Proxy IA] ${verdict.raison}`);
        return { ok: false, status: 0, statusText: verdict.raison, data: null };
    }

    /*
      **La clé est posée ICI, et n'a jamais traversé le pont.**

      L'écran dit pour qui il parle ; le coffre du processus principal fournit la
      clé et `clesDesFournisseurs` la pose là où l'API l'attend — en-tête pour
      Anthropic, paramètre d'URL pour Gemini. Une clé que le renderer ne détient
      pas ne peut pas être posée sur la mauvaise requête.

      Ce que l'appariement clé ↔ hôte ne pouvait pas faire : il vérifiait l'hôte,
      pas la provenance de la clé. Un appel déclaré `custom` pouvait porter celle
      d'Anthropic, parce que c'est l'écran qui assemblait les en-têtes.
    */
    const preparee = poserLaCle(fournisseur, url, headers, (id) => securityManager.getSecret(id));
    if (!preparee.prete) {
        console.warn(`[Proxy IA] ${preparee.raison}`);
        return { ok: false, status: 0, statusText: preparee.raison, data: null };
    }
    const urlFinale = preparee.url;
    const entetesFinaux = preparee.entetes;
    /*
      **Un formulaire « multipart »** (FLUX.2 de Cloudflare, 2026-10-17) :
      l'écran le déclare, on l'assemble ici, après la clé. Son type de contenu
      porte la frontière : il remplace celui qu'aurait annoncé l'écran.
    */
    const multipart = estUnCorpsMultipart(body) ? assemblerLeMultipart(body) : null;
    if (multipart) {
        for (const cle of Object.keys(entetesFinaux)) if (cle.toLowerCase() === 'content-type') delete entetesFinaux[cle];
        entetesFinaux['Content-Type'] = multipart.typeDeContenu;
        entetesFinaux['Content-Length'] = String(multipart.corps.byteLength);
    }

    return new Promise((resolve, reject) => {
        try {
            const parsedUrl = new URL(urlFinale);
            const lib = parsedUrl.protocol === 'https:' ? https : http;

            /*
              ⛔ **Ce qu'on écrit dans le journal ne doit plus contenir l'URL
              entière.** La clé de Gemini EST un paramètre de cette URL : la
              journaliser reviendrait à la recopier dans `main.log`, après
              s'être donné le mal de ne pas la faire voyager. On garde l'hôte et
              le chemin, qui suffisent à diagnostiquer.
            */
            const pourLeJournal = `${parsedUrl.host}${parsedUrl.pathname}`;

            const options: https.RequestOptions = {
                method,
                headers: entetesFinaux,
                // Ces en-têtes portent les clés d'API : un hôte public doit
                // présenter un certificat valide, sans exception. Seul un
                // endpoint d'inférence du réseau local peut être auto-signé.
                rejectUnauthorized: shouldRejectUnauthorized(parsedUrl),
                timeout: 300000 // 300 seconds (5 minutes) for heavy AI analysis (PDFs, etc.)
            };

            const req = lib.request(parsedUrl, options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        const parsed = data ? JSON.parse(data) : null;
                        resolve({
                            ok: res.statusCode ? res.statusCode >= 200 && res.statusCode < 300 : false,
                            status: res.statusCode,
                            statusText: res.statusMessage,
                            data: parsed
                        });
                    } catch {
                        resolve({
                            ok: res.statusCode ? res.statusCode >= 200 && res.statusCode < 300 : false,
                            status: res.statusCode,
                            statusText: res.statusMessage,
                            data: data
                        });
                    }
                });
            });

            req.on('error', (err) => {
                console.error(`[AI Main] Proxy request failed for ${pourLeJournal}:`, err.message);
                reject(err);
            });

            req.on('timeout', () => {
                req.destroy();
                reject(new Error('AI Request timed out'));
            });

            if (multipart) {
                req.write(multipart.corps);
            } else if (body) {
                req.write(typeof body === 'string' ? body : JSON.stringify(body));
            }
            req.end();

        } catch (error: unknown) {
            console.error(`[AI Main] Proxy setup failed for ${url}:`, error);
            reject(error);
        }
    });
});

/*
  --- Sauvegarde automatique ---

  Ce qui vivait ici s'appelait `git:sync`, et exécutait `git stash`,
  `git checkout data-sync` puis `git push` **dans le dépôt de GM-OS lui-même**.
  `data-sync` étant une branche orpheline, la bascule supprimait du disque tous
  les fichiers suivis absents de cette branche : l'application entière. Les
  gestionnaires ont été commentés en mars 2026, et sont **supprimés** ici.

  Ce qui les remplace n'écrit qu'un fichier, sous `userData/backups`, sans
  dialogue et sans jamais invoquer git. Les trois règles et leurs contrôles :
  `electron/sauvegardeAutomatique.ts` et son fichier de tests.
*/
ipcMain.handle('backup:auto-write', async (_event, donnees: unknown, options?: { baisseAttendue?: boolean }) => {
    try {
        return await ecrireSauvegarde(donnees, options ?? {});
    } catch (err) {
        // Une panne de disque ou une destination refusée : l'appelant doit le savoir,
        // pas le deviner d'un `false`.
        const raison = err instanceof Error ? err.message : String(err);
        console.error('[Sauvegarde] Échec :', raison);
        return { statut: 'echec' as const, raison };
    }
});

ipcMain.handle('backup:list', async () => sauvegardesConnues());

ipcMain.handle('backup:reveal', async () => {
    const dossier = dossierDesSauvegardes();
    await fs.ensureDir(dossier);
    shell.openPath(dossier);
});

/*
  **Ouvrir le fichier d'une campagne** — le bouton du cockpit, qui affichait une
  alerte avec le chemin faute de canal (audit du 2026-09-09).

  ⚠️ `shell.openPath` ne montre pas un fichier : il le CONFIE au systeme, qui le
  lance avec ce qui lui est associe. D'ou le verdict de `ouvertureDeFichier` —
  *une campagne s'importe, et son chemin de fichier voyage avec elle.*

  On rend toujours une reponse, jamais une exception : l'appelant est un bouton,
  et un bouton doit pouvoir dire pourquoi il n'a rien fait.
*/
/**
 * **Le manuel du meneur, servi au module d'aide.**
 *
 * Les 52 guides partent en une fois — 456 Ko mesurés — parce que la recherche
 * du module porte sur leur CORPS et doit répondre à la frappe. Voir
 * `electron/guidesDuManuel.ts` pour ce choix et la mesure qui le soutient.
 *
 * ⚠️ **Lecture seule, et aucune écriture n'existe en regard.** Un manuel qu'on
 * peut modifier depuis l'écran qui le consulte est un manuel qui finit par
 * mentir sans qu'on sache quand.
 */
/**
 * **La semence d'une instance de répétition.**
 *
 * Rend le contenu du fichier désigné par `GMOS_SEMENCE`, ou `null`. Une instance
 * ordinaire n'a pas la variable et reçoit donc `null` sans qu'aucun fichier ne
 * soit ouvert.
 *
 * ⚠️ **Ce handler LIT, il n'applique rien.** C'est l'écran qui décide de semer,
 * et seulement après l'hydratation et sur une base vide — voir `useSemence`.
 * *Le processus principal n'a pas à savoir si l'état du meneur est remplaçable.*
 */
ipcMain.handle('semence:lire', async () => {
    const fichier = fichierDeSemence(process.env);
    if (!fichier) return null;

    try {
        if (!(await fs.pathExists(fichier))) {
            log.warn(`[Semence] Fichier introuvable, rien ne sera semé : ${fichier}`);
            return null;
        }
        log.info(`[Semence] Lecture de ${fichier}`);
        return await fs.readJson(fichier);
    } catch (e) {
        log.warn('[Semence] Fichier illisible, rien ne sera semé :', e);
        return null;
    }
});

ipcMain.handle('aide:guides', async () => {
    try {
        return await lireLesGuides(process.env.APP_ROOT || '');
    } catch (error) {
        console.error('[Manuel] Lecture impossible :', error);
        return [];
    }
});

ipcMain.handle('app:open-file', async (_event, chemin: string) => {
    if (typeof chemin !== 'string' || chemin.trim() === '') {
        return { ouvert: false, raison: 'chemin-vide' };
    }
    if (!(await fs.pathExists(chemin))) {
        console.warn('[Ouverture] Introuvable :', chemin);
        return { ouvert: false, raison: 'introuvable' };
    }

    const estUnDossier = (await fs.stat(chemin)).isDirectory();
    const verdict = verdictDOuverture(chemin, estUnDossier);
    if (!verdict.autorise) {
        console.warn(`[Ouverture] Refuse (${verdict.raison}) :`, chemin);
        return { ouvert: false, raison: verdict.raison };
    }

    /* `shell.openPath` rend une chaine VIDE quand tout va bien, et le message
       d'erreur du systeme sinon. */
    const erreur = await shell.openPath(chemin);
    if (erreur) {
        console.warn('[Ouverture] Refus du systeme :', erreur);
        return { ouvert: false, raison: 'systeme' };
    }
    return { ouvert: true };
});

/*
  **Le miroir des médias — chantier n° 4.**

  Les 261 Mo d'images ne peuvent pas voyager dans la sauvegarde de session : avec
  la rotation de douze, cela ferait trois gigaoctets pour des fichiers qui ne
  changent jamais. Le miroir en copie chacun UNE fois.

  Les échecs sont rendus, jamais levés : une image qui refuse de se copier ne
  doit pas empêcher les autres de partir, ni la sauvegarde de session d'aboutir.
*/
ipcMain.handle('miroir:medias-copies', async () => mediasCopies());

ipcMain.handle('miroir:copier-media', async (_event, id: string, octets: ArrayBuffer) => {
    try {
        return await copierUnMedia(id, new Uint8Array(octets));
    } catch (err) {
        const raison = err instanceof Error ? err.message : String(err);
        console.error(`[Miroir] Copie refusée pour « ${id} » :`, raison);
        return { statut: 'echec' as const, raison };
    }
});

/* Le retour. Ces deux-là ne font que LIRE : c'est le rendu qui décide ce qui
   manque et qui le remet en base — lui seul sait ce que sa bibliothèque porte. */
ipcMain.handle('miroir:lire-catalogue', async () => lireLeCatalogue());

ipcMain.handle('miroir:lire-media', async (_event, id: string) => {
    try {
        const octets = await lireUnMedia(id);
        // Le tampon voyage tel quel : le rendu en refait un Blob.
        return octets ? octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) : null;
    } catch (err) {
        console.error(`[Miroir] Lecture refusée pour « ${id} » :`, err);
        return null;
    }
});

ipcMain.handle('miroir:catalogue', async (_event, fiches: FicheDeMedia[]) => {
    try {
        return { statut: 'ecrit' as const, medias: await inscrireAuCatalogue(fiches ?? []) };
    } catch (err) {
        const raison = err instanceof Error ? err.message : String(err);
        console.error('[Miroir] Catalogue non écrit :', raison);
        return { statut: 'echec' as const, raison };
    }
});

/*
  **La sauvegarde de sortie — le moment où tout se perd.**

  Le rendu seul sait construire la charge, donc il faut lui laisser le temps.
  Mais **rien ici ne doit pouvoir empêcher GM-OS de se fermer** : une
  application qui refuse de quitter serait un défaut plus grave que celui qu'on
  répare. Trois filets, dans cet ordre :

  1. le drapeau est posé **avant** de demander quoi que ce soit — donc un échec,
     une exception ou une fenêtre morte laissent la fermeture suivante passer ;
  2. un délai dur de quatre secondes ferme de toute façon ;
  3. le rendu répond dès qu'il a fini, et on n'attend pas la fin du délai.
*/
let sortieDejaTraitee = false;

/** Le rendu peut-il encore construire une charge ? */
function leRenduRepond(): boolean {
    return !!win && !win.isDestroyed() && !!win.webContents && !win.webContents.isDestroyed();
}

/**
 * Demande au rendu d'écrire une dernière sauvegarde, puis `reprendre()`.
 *
 * `sortieDejaTraitee` est posé **avant** toute demande : quoi qu'il arrive
 * ensuite — exception, rendu muet, sauvegarde en échec — la tentative de sortie
 * suivante passe sans repasser par ici.
 */
function sauvegarderAvantDeSortir(reprendre: () => void) {
    sortieDejaTraitee = true;
    let fini = false;

    /*
      **Deux travaux à la sortie, et un seul délai pour les deux.**

      *Signalé par David le 2026-08-30 : « quand je ferme l'application, le
      Ulanzi ne reprend pas sa routine ».* La restitution de l'afficheur vivait
      dans un nettoyage d'effet React — or **fermer une fenêtre Electron ne
      démonte pas l'arbre React**, donc ce nettoyage n'était jamais appelé.

      Elle rejoint donc la sauvegarde sur ce rail : le rendu est encore vivant
      ici (`leRenduRepond`), et c'est tout l'intérêt de cette fonction. Les deux
      partent **en parallèle** et l'on repart quand les deux ont répondu.

      **Un seul mécanisme retient la fermeture, et c'est délibéré.** Un second
      `preventDefault` sur `before-quit`, posé à côté de celui-ci, finirait par
      produire une application qui ne se ferme plus — un défaut plus grave que
      celui qu'on répare. Le délai dur reste donc unique et partagé.
    */
    const attendus = new Set(['sauvegarde', 'ulanzi']);

    const finir = () => {
        if (fini) return;
        fini = true;
        clearTimeout(delai);
        ipcMain.removeListener('backup:before-quit-done', sauvegardeFinie);
        ipcMain.removeListener('ulanzi:before-quit-done', ulanziRendu);
        reprendre();
    };

    const aFini = (qui: string) => {
        attendus.delete(qui);
        if (attendus.size === 0) finir();
    };
    const sauvegardeFinie = () => aFini('sauvegarde');
    const ulanziRendu = () => aFini('ulanzi');

    const delai = setTimeout(finir, 4000); // le filet dur : on sort de toute façon
    ipcMain.once('backup:before-quit-done', sauvegardeFinie);
    ipcMain.once('ulanzi:before-quit-done', ulanziRendu);

    try {
        win!.webContents.send('backup:before-quit');
        win!.webContents.send('ulanzi:before-quit');
    } catch {
        finir();
    }
}

/**
 * **Le bouton « Quitter GM-OS » n'avait aucun destinataire.**
 *
 * `preload.ts` envoie `app:quit` depuis le 2026-… et **aucun `ipcMain.on` ne
 * l'écoutait** — vérifié dans l'historique : le gestionnaire n'a jamais existé.
 * Le bouton demandait confirmation, puis ne faisait rien. Le voici.
 */
ipcMain.on('app:quit', () => app.quit());

/*
  **Les deux portes de sortie, et elles ne sont pas la même.**

  `before-quit` couvre le bouton « Quitter » et le menu. **La croix de la fenêtre
  ne passe pas par là** : elle déclenche `close`, puis `window-all-closed`, qui
  appelle `app.quit()` alors que la fenêtre est déjà détruite — donc plus
  personne pour construire la sauvegarde. Or la croix est le geste le plus
  courant. Les deux portes sont donc gardées, par la même fonction et le même
  drapeau.

  **Rien ici ne doit pouvoir empêcher GM-OS de se fermer** : une application qui
  refuse de quitter serait un défaut plus grave que celui qu'on répare. Trois
  filets — le drapeau posé d'avance, le délai dur de quatre secondes, et la
  réponse du rendu qui n'attend pas ce délai.
*/
app.on('before-quit', (event) => {
    if (sortieDejaTraitee || !leRenduRepond()) return;
    event.preventDefault();
    sauvegarderAvantDeSortir(() => app.quit());
});

ipcMain.handle('npc:select-avatar', async () => {
    const { filePaths } = await dialog.showOpenDialog({
        title: 'Sélectionner un Avatar',
        filters: [{ name: 'Images', extensions: ['jpg', 'png', 'gif', 'webp', 'jpeg'] }],
        properties: ['openFile']
    });

    if (filePaths && filePaths.length > 0 && typeof filePaths[0] === 'string') {
        const rawPath = filePaths[0];
        // Le MJ a choisi ce fichier : son dossier devient servable aux tablettes.
        mediaAccess.allowFile(rawPath);
        const normalized = rawPath.replace(/\\/g, '/');
        // If it's in public/assets/avatars/npc, use gmos path, else return raw for save-avatar to handle
        return normalized;
    }
    return null;
});

ipcMain.handle('npc:save-avatar', async (_event, buffer: Buffer, fileName: string) => {
    try {
        const avatarsDir = path.join(process.env.APP_ROOT || '', 'public', 'assets', 'avatars', 'npc');
        await fs.ensureDir(avatarsDir);
        
        const filePath = path.join(avatarsDir, fileName);
        if (!filePath || typeof filePath !== 'string') throw new Error('Chemin d\'avatar invalide.');

        await fs.writeFile(filePath, buffer);
        
        const normalized = filePath.replace(/\\/g, '/');
        return `gmos://media/${normalized}`;
    } catch (error) {
        console.error('[Main] Error saving avatar:', error);
        return null;
    }
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
        win = null
    }
})

app.on('activate', () => {
    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow()
    }
})

/**
 * Le thème des fenêtres que **le système** dessine pour nous.
 *
 * **Le défaut, relevé par David le 2026-08-15, deux fois** : le menu d'une liste
 * déroulante s'ouvrait en gris pâle, illisible, au milieu d'une interface
 * sombre. Un menu de `<select>` n'est pas rendu par la page — sous Windows,
 * Chromium en fait une **fenêtre native**, et c'est `nativeTheme` qui décide de
 * son apparence, pas la CSS de la page.
 *
 * `color-scheme: dark` était nécessaire mais pas suffisant : il règle ce que la
 * page dessine, jamais ce que le système dessine pour elle. Sans cette ligne, la
 * fenêtre suit le thème de Windows — clair chez David — quoi que la feuille de
 * style déclare.
 *
 * Posé **avant** `whenReady` : une fenêtre créée avant l'aurait ignoré.
 */
nativeTheme.themeSource = 'dark';

app.whenReady().then(async () => {
    /*
      ⭐ **Le balayage du miroir de `databases/`** — le second déclencheur.

      Les écritures de l'application se reflètent toutes seules ; **celui-ci
      attrape ce que le meneur a édité à la main**, hors de GM-OS, entre deux
      démarrages. *Sans lui, le filet ne couvrirait que la moitié des façons
      d'écrire dans ce dossier — et pas celle qui existait la première.*

      ⚠️ **Il ne bloque pas le démarrage** : 1,3 Mo et 163 fichiers, mais c'est
      un balayage de disque, et *rien de ce qui protège ne doit retarder ce qui
      sert.* Une erreur se consigne et se tait.
    */
    void balayerLesDonnees(
        racineDesDonnees(process.env.APP_ROOT || ''),
        dossierDuMiroirDesDonnees(),
    )
        .then((bilan) => {
            if (bilan.copies > 0 || bilan.refuses > 0) {
                console.log(
                    `[Miroir] databases : ${bilan.copies} copié(s), `
                    + `${bilan.inchanges} inchangé(s), ${bilan.refuses} refusé(s).`,
                );
            }
        })
        .catch((err) => console.error('[Miroir] balayage impossible :', err));

    // Un import de paquet coupé par une fermeture ne laisse rien derrière lui.
    await balayerLesProvisoires().catch((err) => console.error('[Paquets importés] nettoyage impossible :', err));

    // Clean temp media on startup
    try {
        if (await fs.pathExists(TEMP_MEDIA_DIR)) {
            await fs.emptyDir(TEMP_MEDIA_DIR);
            console.log('[Main] Temp media directory cleared');
        }
    } catch (e) {
        console.warn('[Main] Could not clear temp media directory:', e);
    }

    // Register custom protocol handler for local media
    protocol.handle('gmos', (request) => {
        console.log(`[Protocol:GMOS] Request received: ${request.url}`);
        if (!request || !request.url) {
            console.error('[Protocol:GMOS] Missing request URL');
            return new Response('URL manquante', { status: 400 });
        }
        
        try {
            const rawUrl = String(request.url);
            console.log(`[Protocol:GMOS] Raw URL string: "${rawUrl}"`);
            const url = rawUrl.replace(/^gmos:\/\/media\//, '');
            console.log(`[Protocol:GMOS] Decoded path part: "${url}"`);
            const decodedPath = cheminServable(decodeURIComponent(url));
            if (decodedPath === null) return new Response('Image introuvable', { status: 404 });
            // On Windows, the path might start with C:/, net.fetch handles it well if it's a file:// URL or absolute path
            const appRoot = process.env.APP_ROOT || '';
            const absolutePath = path.isAbsolute(decodedPath) ? decodedPath : path.join(appRoot, decodedPath);
            console.log(`[Protocol:GMOS] Final absolute path: "${absolutePath}"`);
            return net.fetch(`file:///${absolutePath}`);
        } catch (error) {
            console.error('[Main] protocol:gmos error:', error);
            const errMsg = error instanceof Error ? error.message : String(error);
            return new Response(`Erreur interne du protocole gmos: ${errMsg}`, { status: 500 });
        }
    });

    // Relais entre fenêtres locales, hébergé par le process principal.
    // La liste des fenêtres est relue à chaque message : le Player Hub et le
    // projecteur vont et viennent.
    /**
     * Rôle d'une fenêtre, déduit de son `webContents.id`.
     *
     * Le process principal est le seul point qui tienne les trois références —
     * `win`, `hubWindow`, `projectorWindows` —, donc le seul à pouvoir établir
     * un rôle que l'émetteur ne choisit pas lui-même.
     *
     * Le Player Hub et la tablette partagent `hubWindow` : ils obéissent aux
     * mêmes règles, celles d'une fenêtre secondaire.
     */
    const resolveRelayRole = (windowId: number): RelayRole => {
        if (win && !win.isDestroyed() && win.webContents.id === windowId) return 'gm';
        if (hubWindow && !hubWindow.isDestroyed() && hubWindow.webContents.id === windowId) return 'hub';

        for (const [, projWin] of projectorWindows) {
            if (!projWin.isDestroyed() && projWin.webContents.id === windowId) return 'projector';
        }

        return 'unknown';
    };

    const listRelayTargets = (): RelayTarget[] =>
        BrowserWindow.getAllWindows().map(w => ({
            id: w.webContents.id,
            role: resolveRelayRole(w.webContents.id),
            isDestroyed: () => w.isDestroyed() || w.webContents.isDestroyed(),
            send: (channel: string, message: string, senderRole: RelayRole) =>
                w.webContents.send(channel, message, senderRole),
        }));

    installWindowRelay(ipcMain, listRelayTargets, {
        resolveRole: resolveRelayRole,
        onDenied: (role, type, detail) =>
            auditDenied(`Message '${type}' refusé au relais — fenêtre '${role}' : ${detail}`),
    });

    // Le registre observe le flux relayé pour savoir quelle fenêtre détient quel
    // jeton. Il n'arbitre pas l'octroi — voir electron/TokenLockRegistry.ts.
    const tokenLocks = new TokenLockRegistry();
    ipcMain.on(RELAY_PUBLISH_CHANNEL, (event, _type, message) => {
        tokenLocks.observe(event.sender.id, message);
    });

    // Une fenêtre fermée en plein glisser-déposer immobilisait le jeton jusqu'à
    // l'expiration de cinq secondes. Le process principal est le seul point qui
    // voit la fenêtre disparaître : il libère à sa place.
    app.on('browser-window-created', (_event, window) => {
        const windowId = window.webContents.id;

        window.once('closed', () => {
            for (const lock of tokenLocks.releaseForWindow(windowId)) {
                // -1 ne correspond à aucune fenêtre : le message part donc à
                // toutes, y compris à celles qui auraient survécu à l'émetteur.
                relayToOthers(listRelayTargets(), -1, buildUnlockMessage(lock));
            }
        });
    });

    // createWindow() démarre déjà le SyncServer (voir syncServer.start()).
    createWindow();

    // --- Display Management ---
    screen.on('display-added', () => {
        console.log('[Main] Display added');
        win?.webContents.send('app:display-changed', screen.getAllDisplays().length);
    });

    screen.on('display-removed', () => {
        console.log('[Main] Display removed');
        win?.webContents.send('app:display-changed', screen.getAllDisplays().length);
    });

    screen.on('display-metrics-changed', () => {
        console.log('[Main] Display metrics changed');
        win?.webContents.send('app:display-changed', screen.getAllDisplays().length);
    });
})
