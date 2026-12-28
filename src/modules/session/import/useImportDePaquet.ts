import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { gmToast } from '../../../stores/useToastStore';
import { useSessionOSStore } from '../useSessionOSStore';
import { construireLesPaquets, type ChoixDImport } from './construireLesPaquets';
import { enregistrerLImport } from './enregistrerLImport';
import { FichierRefuse, lireLesFichiers, type PageAffichable } from './lireLesFichiers';

export type OutilDeTri = 'dos' | 'ecarter' | 'categorie';
export type PageATrier = PageAffichable & { adresse: string };
export type Dos = { page: number } | { image: Blob; adresse: string } | null;

type Phase =
    | { nom: 'repos' }
    | { nom: 'lecture'; fichier: string; faites: number; total: number; dernieres: { page: number; adresse: string }[] }
    | { nom: 'tri' | 'enregistrement'; pages: PageATrier[] };

const VIGNETTES_DE_LECTURE = 8;

/**
 * **L'import d'un paquet, du fichier choisi à la bibliothèque** — registre § 381, T6.
 *
 * Quitter l'écran annule : la lecture s'arrête, l'écriture efface ce qu'elle a posé,
 * et les adresses des vignettes sont rendues.
 */
export function useImportDePaquet(jeuParDefaut: string) {
    const { t } = useTranslation();
    const addDeck = useSessionOSStore(s => s.addDeck);
    const pont = window.appBridge?.paquets;

    const [phase, setPhase] = useState<Phase>({ nom: 'repos' });
    const [erreur, setErreur] = useState<string | null>(null);
    const [outil, setOutil] = useState<OutilDeTri>('dos');
    const [nom, setNom] = useState('');
    const [systemId, setSystemId] = useState(jeuParDefaut);
    const [ecartees, setEcartees] = useState<ReadonlySet<number>>(new Set());
    const [dos, setDos] = useState<Dos>(null);
    const [debuts, setDebuts] = useState<ChoixDImport['debutsDeCategorie']>([]);
    /** La page dont on écrit le nom de catégorie. */
    const [enNommage, setEnNommage] = useState<number | null>(null);

    const enCours = useRef<AbortController | null>(null);
    const adresses = useRef<string[]>([]);
    const adresseDe = (image: Blob) => {
        const adresse = URL.createObjectURL(image);
        adresses.current.push(adresse);
        return adresse;
    };
    const toutLacher = useCallback(() => {
        enCours.current?.abort();
        enCours.current = null;
        adresses.current.forEach(a => URL.revokeObjectURL(a));
        adresses.current = [];
    }, []);
    useEffect(() => toutLacher, [toutLacher]);

    const annuler = () => {
        toutLacher();
        setPhase({ nom: 'repos' });
        setErreur(null);
    };

    const messageDe = (err: unknown) => {
        if (!(err instanceof FichierRefuse)) return t('modules:session.deck_module.import.erreurs.enregistrement');
        return err.motif === 'choix'
            ? t('modules:session.deck_module.import.erreurs.choix')
            : t('modules:session.deck_module.import.erreurs.lecture');
    };

    const choisir = async (fichiers: File[]) => {
        if (fichiers.length === 0) return;
        annuler();
        const controle = enCours.current = new AbortController();
        const fichier = fichiers.length === 1
            ? fichiers[0].name
            : t('modules:session.deck_module.import.plusieurs_images', { count: fichiers.length });
        const lues = new Map<number, string>();
        setPhase({ nom: 'lecture', fichier, faites: 0, total: 0, dernieres: [] });
        try {
            const pages = await lireLesFichiers(fichiers, {
                signal: controle.signal,
                progression: (faites, total, page) => {
                    if (controle.signal.aborted) return;
                    if (page) lues.set(page.page, adresseDe(page.vignette));
                    const dernieres = [...lues].slice(-VIGNETTES_DE_LECTURE).map(([n, adresse]) => ({ page: n, adresse }));
                    setPhase({ nom: 'lecture', fichier, faites, total, dernieres });
                },
            });
            if (controle.signal.aborted) return;
            setNom(fichiers.length === 1 ? fichiers[0].name.replace(/\.[^.]+$/, '') : '');
            setSystemId(jeuParDefaut);
            setEcartees(new Set());
            setDos(null);
            setDebuts([]);
            setEnNommage(null);
            setOutil('dos');
            setPhase({ nom: 'tri', pages: pages.map(p => ({ ...p, adresse: lues.get(p.page)! })) });
        } catch (err) {
            if (controle.signal.aborted) return;
            annuler();
            setErreur(messageDe(err));
        }
    };

    const choisirLeDos = async (fichier: File | undefined) => {
        const controle = enCours.current;
        if (!fichier || !controle) return;
        setErreur(null);
        try {
            const [page] = await lireLesFichiers([fichier], { signal: controle.signal });
            if (!controle.signal.aborted) setDos({ image: page.image, adresse: adresseDe(page.vignette) });
        } catch (err) {
            if (!controle.signal.aborted) setErreur(messageDe(err));
        }
    };

    /** Le dos est une page gardée : le choisir la reprend, l'écarter le retire. */
    const toucher = (n: number) => {
        const estLeDos = dos !== null && 'page' in dos && dos.page === n;
        const sansElle = new Set([...ecartees].filter(p => p !== n));
        if (outil === 'dos') {
            setDos(estLeDos ? null : { page: n });
            setEcartees(sansElle);
        } else if (outil === 'ecarter') {
            setEcartees(ecartees.has(n) ? sansElle : new Set([...ecartees, n]));
            if (estLeDos) setDos(null);
        } else {
            setEnNommage(n);
        }
    };

    /** Un nom vide retire la catégorie. */
    const nommer = (n: number, texte: string) => {
        const propre = texte.trim();
        setDebuts(d => [...d.filter(x => x.page !== n), ...(propre ? [{ page: n, nom: propre }] : [])].sort((a, b) => a.page - b.page));
        setEnNommage(null);
    };

    const pages = phase.nom === 'tri' || phase.nom === 'enregistrement' ? phase.pages : null;
    const paquets = useMemo(
        () => pages ? construireLesPaquets(pages, { nom: nom.trim(), ecartees, dos, debutsDeCategorie: debuts }) : [],
        [pages, nom, ecartees, dos, debuts],
    );
    const pretAEnregistrer = phase.nom === 'tri' && nom.trim() !== '' && paquets.length > 0;

    const enregistrer = async () => {
        const controle = enCours.current;
        if (!pages || !pont || !controle || !pretAEnregistrer) return;
        setErreur(null);
        setEnNommage(null);
        setPhase({ nom: 'enregistrement', pages });
        try {
            const { copie } = await enregistrerLImport(paquets, { pont, ajouterLePaquet: addDeck, systemId, signal: controle.signal });
            if (copie) gmToast(t('modules:session.deck_module.import.fini', { count: paquets.length }));
            else gmToast(t('modules:session.deck_module.import.fini_sans_copie'), 'warning');
            if (enCours.current === controle) annuler();
        } catch (err) {
            if (controle.signal.aborted) return;
            setErreur(messageDe(err));
            setPhase({ nom: 'tri', pages });
        }
    };

    return {
        disponible: pont !== undefined,
        phase, pages, paquets, erreur, pretAEnregistrer,
        outil, setOutil, nom, setNom, systemId, setSystemId,
        ecartees, dos, retirerLeDos: () => setDos(null), debuts, enNommage, setEnNommage,
        choisir, choisirLeDos, toucher, nommer, annuler, enregistrer,
    };
}

export type ImportDePaquet = ReturnType<typeof useImportDePaquet>;
