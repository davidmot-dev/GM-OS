import type { VueEcurie } from '../../../../outils/pendragon/modules/ecurie';
import { EMPLACEMENTS, LIBELLES_DES_EMPLACEMENTS, TABLE_DES_CHEVAUX } from '../../combat/logic/ecurieDePendragon';
import { Formulaire, Rubrique, type Transmettre } from './ElementsPendragon';
import { n, t } from './champsPendragon';
export function VueEcuriePendragon({ vue, personnageId, transmettre }: { vue: VueEcurie; personnageId: string; transmettre: Transmettre }) {
    const ecurie = vue.ecuries.find(e => e.personnageId === personnageId);
    const agir = (charge: unknown) => transmettre({ id: 'agir', charge });
    return <><Rubrique titre="Les cinq montures"><p>Les chevaux de la fiche sont aussi ceux de Combat-OS. La monture du jour sert au combat monté.</p>
        {ecurie ? ecurie.chevaux.map(c => <article className="pdr-carte" key={c.emplacement}><h4>{LIBELLES_DES_EMPLACEMENTS[c.emplacement]} {ecurie.monture === c.emplacement ? '· Monture du jour' : ''}</h4><p>{c.libelle} · {c.present ? `${c.entraine ? 'Entraîné au combat' : 'Monte ou travail'} · PV ${c.pv === null ? '?' : Math.max(0, c.pv - c.sante.perdus)} / ${c.pv ?? '?'} · Mouvement ${c.mouvement ?? '?'}` : 'Non renseigné'}</p>
            {c.present && <><p>TAI {c.tai ?? '?'} · DEX {c.dex ?? '?'} · FOR {c.for ?? '?'} · CON {c.con ?? '?'} · Armure {c.armure} · Charge {c.degatsCharge === null ? '—' : `${c.degatsCharge}d6`}</p><p>{c.sante.etat || 'Reposé'} · Pansage {c.sante.pansage} · {c.sante.perdusDuRound} PV perdus au round {c.sante.round ?? '—'}</p></>}{c.douteux && <p className="pdr-source">{c.douteux}</p>}</article>) : <p>Relire la fiche au poste MJ pour consulter les chevaux.</p>}</Rubrique>
        {vue.role === 'mj' && <><Formulaire titre="Préparer une décision d’écurie" bouton="Examiner le changement" champs={[
            { nom: 'cheval', libelle: 'Cheval', options: EMPLACEMENTS.map(e => [e, LIBELLES_DES_EMPLACEMENTS[e]]) },
            { nom: 'operation', libelle: 'Décision', options: [['monter', 'Choisir comme monture du jour'], ['type', 'Renseigner le type'], ['blessure', 'Blessure · points nets après armure'], ['semaine', 'Semaine de repos et guérison'], ['epuisement', 'Test de CON · effort excessif'], ['pansage', 'Test d’Équitation · pansage'], ['marechal', 'Passage au maréchal-ferrant'], ['soins', 'Premiers soins · une blessure'], ['calmer', 'Équitation · calmer le cheval de guerre']] },
            { nom: 'type', libelle: 'Type (pour renseigner)', options: TABLE_DES_CHEVAUX.map(t => [t.nom, t.nom]), facultatif: true },
            { nom: 'points', libelle: 'Points nets / perte restante de la blessure', type: 'number', min: 0, valeur: 0 },
            { nom: 'round', libelle: 'Round de la blessure', type: 'number', min: 0, valeur: 1 },
            { nom: 'valeur', libelle: 'Valeur de Premiers soins ou d’Équitation', type: 'number', min: 0, max: 100, valeur: 15 },
            { nom: 'blessureId', libelle: 'Référence unique de blessure (soins)', facultatif: true },
            { nom: 'motif', libelle: 'Contexte / décision du MJ', type: 'textarea' },
        ]} soumettre={f => agir({ personnageId, cheval: t(f, 'cheval'), operation: t(f, 'operation'), ...(t(f, 'type') ? { type: t(f, 'type') } : {}), points: n(f, 'points'), round: n(f, 'round'), valeur: n(f, 'valeur'), ...(t(f, 'blessureId') ? { blessureId: t(f, 'blessureId') } : {}), motif: t(f, 'motif') })} />
            <Rubrique titre="Soins et combat"><p>Premiers soins : une tentative par blessure identifiée. L’identifiant reste utilisé après annulation du bilan. Équitation 15+ recommandée pour soigner un cheval ; sinon examiner l’avis du MJ.</p><p>Une semaine guérit de CON/5. Elle efface la fatigue, jamais l’épuisement définitif. Les dégâts saisis sont déjà réduits par l’armure.</p><p className="pdr-source">Livre du Joueur p. 180–187, 199. Charge, hauteur, plafond d’Équitation et choix de manœuvre restent dans Combat-OS.</p></Rubrique></>}
    </>;
}
