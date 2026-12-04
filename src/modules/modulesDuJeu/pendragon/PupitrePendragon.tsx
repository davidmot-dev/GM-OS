import { useEffect, useRef, useState } from 'react';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';
import { lireChevalierNatif, terminerCreationNativePendragon, terminerRaccordNatifPendragon } from './raccordNatifPendragon';
import { VuesPendragon, VueJoueurPendragon, type VuePendragon } from './VuesPendragon';
import type { IdModulePendragon } from './raccordPendragon';
import { isDeepEqual } from '../../../utils/syncUtils';
export function PupitrePendragon({ vue: brute, envoyerCommande, surLePoste = true }: { vue: unknown; envoyerCommande: (c: CommandeDeModule) => Promise<ResultatDeModule>; surLePoste?: boolean }) {
    const vue = brute as VuePendragon;
    const [choisi, choisir] = useState(''), [erreur, signaler] = useState(''), [occupe, bloquer] = useState(false), verrou = useRef(false);
    const joueurs = useSessionOSStore(s => s.players), campagneId = useSessionOSStore(s => s.activeCampaignId), pilotes = useSessionOSStore(s => s.customGameDrivers);
    const actif = vue.personnages.some(p => p.id === choisi) ? choisi : vue.personnages[0]?.id ?? '';
    let refletAEnvoyer = '', erreurLecture = '';
    if (surLePoste && actif && !vue.ecriture && !(vue.type === 'famille' && vue.creation)) try {
        const natif = lireChevalierNatif(actif)?.reflet;
        if (natif && !isDeepEqual(natif, vue.reflets.find(r => r.personnageId === actif))) refletAEnvoyer = JSON.stringify(natif);
        else if (!natif) erreurLecture = 'Fiche Pendragon compatible absente pour ce chevalier.';
    } catch (e) { erreurLecture = e instanceof Error ? e.message : String(e); }
    useEffect(() => {
        if (!refletAEnvoyer || !surLePoste) return;
        let actif = true;
        void envoyerCommande({ id: 'reflet', charge: JSON.parse(refletAEnvoyer) }).then(r => { if (actif) signaler(r.ok ? '' : r.erreur); }, e => { if (actif) signaler(String(e)); });
        return () => { actif = false; };
    }, [refletAEnvoyer, surLePoste, envoyerCommande, joueurs, campagneId, pilotes]);
    const transmettre = async (c: CommandeDeModule) => {
        if (verrou.current || refletAEnvoyer) throw new Error('Attendre la relecture ou la fin de l’enregistrement en cours.');
        verrou.current = true; bloquer(true); signaler('');
        try { const r = await envoyerCommande(c); if (!r.ok) throw new Error(r.erreur); }
        catch (e) { signaler(e instanceof Error ? e.message : String(e)); throw e; }
        finally { verrou.current = false; bloquer(false); }
    };
    const moduleId: IdModulePendragon = `pendragon-${vue.type}`;
    return <VuesPendragon vue={vue} actif={actif} choisir={choisir} transmettre={transmettre} surLePoste={surLePoste} erreur={erreur || erreurLecture} occupe={occupe || !!refletAEnvoyer}
        confirmer={async annuler => { if (!vue.ecriture || !surLePoste) throw new Error('Confirmer au poste MJ.'); await terminerRaccordNatifPendragon(moduleId, vue.ecriture, annuler); }}
        confirmerCreation={async annuler => { if (vue.type !== 'famille' || !vue.creation || !surLePoste) throw new Error('Confirmer au poste MJ.'); await terminerCreationNativePendragon(vue.creation, annuler); }} />;
}
export function JoueurPendragon({ vue, envoyerCommande }: { vue: unknown; envoyerCommande: (c: CommandeDeModule) => Promise<ResultatDeModule> }) {
    return <VueJoueurPendragon vue={vue as VuePendragon} transmettre={async c => { const r = await envoyerCommande(c); if (!r.ok) throw new Error(r.erreur); }} />;
}
