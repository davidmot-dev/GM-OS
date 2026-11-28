import { useEffect, useState } from 'react';
import { PupitreSourcesNoc } from './VuesSourcesNoc';
import { lireCabaleNative, terminerRaccordNatifSources } from './raccordNatifDesSourcesNoc';
import type { VueSourcesMJ } from '../../../../outils/noc/sources/moteur.mjs';
import { empreinteReflet } from '../../../../outils/noc/sources/moteur.mjs';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';
import { useSessionOSStore } from '../../session/useSessionOSStore';
import { useRessourcesDeTableStore } from '../../table/useRessourcesDeTableStore';

export function PupitreSourcesNatif({ vue, envoyerCommande, surLePoste = true }: { vue: VueSourcesMJ;
    envoyerCommande: (c: CommandeDeModule) => Promise<ResultatDeModule>; surLePoste?: boolean }) {
    // Collections stables sélectionnées ; la dérivation se fait après le sélecteur Zustand.
    const campagnes = useSessionOSStore(s => s.campaigns), active = useSessionOSStore(s => s.activeCampaignId);
    const reserves = useRessourcesDeTableStore(s => s.reserves);
    const [erreur, signaler] = useState('');
    const reflet = surLePoste ? lireCabaleNative()?.reflet : undefined;
    const aEnvoyer = reflet && !vue.ecriture && (!vue.reflet || empreinteReflet(reflet) !== empreinteReflet(vue.reflet)) ? JSON.stringify(reflet) : '';
    useEffect(() => {
        if (!surLePoste || !aEnvoyer) return;
        let actif = true;
        void envoyerCommande({ id: 'reflet', charge: JSON.parse(aEnvoyer) }).then(r => { if (actif) signaler(r.ok ? '' : r.erreur); }, e => { if (actif) signaler(String(e)); });
        return () => { actif = false; };
    }, [aEnvoyer, surLePoste, envoyerCommande, campagnes, active, reserves]);
    return <>{erreur && <p role="alert">{erreur}</p>}<PupitreSourcesNoc vue={vue} envoyerCommande={envoyerCommande} surLePoste={surLePoste}
        confirmer={async annuler => { if (!surLePoste || !vue.ecriture) throw new Error('Confirmer au poste MJ.');
            await terminerRaccordNatifSources(vue.ecriture.campagneId, vue.ecriture.id, annuler); }} /></>;
}
