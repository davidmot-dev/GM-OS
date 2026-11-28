import { useEffect, useState } from 'react';
import type { MediaArchives, IntegrationArchives } from '../../../../outils/noc/archives/moteur.mjs';

/** Même protocole que LCARS : le serveur contrôle la projection du lecteur à chaque requête. */
export function ImagePriveeNoc({ media, ressources }: { media: MediaArchives; ressources?: IntegrationArchives['ressources'] }) {
    const [resolution, resoudre] = useState<{ cle: string; url: string } | null>(null), [echec, signaler] = useState<string | null>(null);
    const prive = /^\/modules-prives\/[^/]+\/noc-archives-cladogrammes\/[a-f0-9]{64}$/.test(media.source);
    const directe = /^data:image\/(?:png|jpeg|webp);base64,/.test(media.source);
    const jeton = ressources?.jeton, port = ressources?.port, baseDonnee = ressources?.base;
    const cle = JSON.stringify([media.source, jeton, port, baseDonnee]);
    useEffect(() => {
        if (!prive || !jeton || !port) return;
        const controle = new AbortController(); let vivant = true, url: string | null = null;
        const base = baseDonnee || `http://${location.hostname}:${port}`;
        void fetch(new URL(media.source, base), { headers: { 'x-gmos-module-session': jeton }, cache: 'no-store', credentials: 'omit', signal: controle.signal })
            .then(async r => { if (!r.ok) throw new Error('Accès retiré ou image indisponible.'); return r.blob(); })
            .then(blob => { if (vivant) { url = URL.createObjectURL(blob); resoudre({ cle, url }); } })
            .catch(() => { if (vivant) signaler(cle); });
        return () => { vivant = false; controle.abort(); if (url) URL.revokeObjectURL(url); };
    }, [media.source, prive, jeton, port, baseDonnee, cle]);
    const source = directe ? media.source : prive && resolution?.cle === cle ? resolution.url : null;
    if (echec === cle || !directe && !prive || prive && (!jeton || !port)) return <p role="status">Image indisponible ou accès retiré. Le texte du document reste consultable.</p>;
    return source ? <img className="noc-archive-image" src={source} alt={media.nom} onError={() => signaler(cle)} /> : <p role="status">Chargement de l’image privée…</p>;
}
