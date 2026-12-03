import type { VueEcurie } from '../../../../outils/pendragon/modules/ecurie';
import { ARMURES_DE_CHEVAL, EMPLACEMENTS, LIBELLES_DES_EMPLACEMENTS, TABLE_DES_CHEVAUX } from '../../combat/logic/ecurieDePendragon';
import { etapeDeLAge, gloireDesRobes, ROBES, surcoutDesTours, TABLE_10_5, TOURS } from '../../combat/logic/elevageDePendragon';
import { Formulaire, Rubrique, type Transmettre } from './ElementsPendragon';
import { b, n, t } from './champsPendragon';
export function VueEcuriePendragon({ vue, personnageId, transmettre }: { vue: VueEcurie; personnageId: string; transmettre: Transmettre }) {
    const ecurie = vue.ecuries.find(e => e.personnageId === personnageId);
    const agir = (charge: unknown) => transmettre({ id: 'agir', charge });
    // L'élevage (03/12/2026, § 312) : poulains du module et gestes du meneur (p. 184-187).
    const elever = (charge: unknown) => transmettre({ id: 'elevage', charge });
    const poulains = vue.poulains.filter(p => p.personnageId === personnageId);
    const gloire = ecurie ? gloireDesRobes(ecurie.chevaux.filter(c => c.present).map(c => c.elevage.robe)) : { total: 0, detail: [] };
    const robes = ROBES.map(r => [r.nom, `${r.nom}${r.gloire ? ` · ${r.gloire} de Gloire passive` : ''}`] as const);
    const parents = [
        ...(ecurie?.chevaux.filter(c => c.present).map(c => [`fiche:${c.emplacement}`, `${c.libelle} (${LIBELLES_DES_EMPLACEMENTS[c.emplacement]})`] as const) ?? []),
        ...poulains.map(p => [`poulain:${p.id}`, `${p.nom} (poulain, ${p.type})`] as const),
    ];
    const parentLu = (v: string) => v.startsWith('poulain:') ? { source: 'poulain', id: v.slice(8) } : { source: 'fiche', cheval: v.slice(6) };
    return <><Rubrique titre="Les cinq montures"><p>Les chevaux de la fiche sont aussi ceux de Combat-OS. La monture du jour sert au combat monté.</p>
        {ecurie ? ecurie.chevaux.map(c => <article className="pdr-carte" key={c.emplacement} data-cheval-ecurie={c.emplacement}><h4>{LIBELLES_DES_EMPLACEMENTS[c.emplacement]} {ecurie.monture === c.emplacement ? '· Monture du jour' : ''}</h4><p>{c.libelle} · {c.present ? `${c.entraine ? 'Entraîné au combat' : 'Monte ou travail'} · PV ${c.pv === null ? '?' : Math.max(0, c.pv - c.sante.perdus)} / ${c.pv ?? '?'} · Mouvement ${c.mouvement ?? '?'}` : 'Non renseigné'}</p>
            {c.present && <><p>TAI {c.tai ?? '?'} · DEX {c.dex ?? '?'} · FOR {c.for ?? '?'} · CON {c.con ?? '?'} · Armure {c.armureNaturelle}{c.harnois ? ` + ${c.harnois.armure} (${c.harnois.nom}) = ${c.armure}` : ''} · Charge {c.degatsCharge === null ? '—' : `${c.degatsCharge}d6`}</p><p>{c.sante.etat || 'Reposé'} · Pansage {c.sante.pansage} · {c.sante.perdusDuRound} PV perdus au round {c.sante.round ?? '—'}</p>
                <p data-elevage-cheval>{c.elevage.robe || 'Robe non notée'} · {c.elevage.age === null ? 'âge non noté' : `${c.elevage.age} ans, ${c.elevage.etape}`}{c.elevage.personnalite.length ? ` · ${c.elevage.personnalite.join(', ')}` : ''}{c.elevage.tours.length ? ` · tours : ${c.elevage.tours.join(', ')} (${surcoutDesTours(c.elevage.tours.length)})` : ''}</p></>}{c.harnoisTropLourd && <p className="pdr-source" data-harnois-trop-lourd>⚠ {c.harnoisTropLourd}</p>}{c.douteux && <p className="pdr-source">{c.douteux}</p>}</article>) : <p>Relire la fiche au poste MJ pour consulter les chevaux.</p>}
        {ecurie && <p data-gloire-des-robes>Gloire passive des robes : {gloire.total ? `${gloire.total} par an (${gloire.detail.map(d => `${d.robe} ${d.gloire}`).join(', ')}), une fois par couleur ; proposée à la Phase d’hiver.` : 'aucune (blanc 50, gris 25, alezan 15, palomino 5).'}</p>}</Rubrique>
        <Rubrique titre="Poulains et jeunes chevaux">{poulains.length ? poulains.map(p => <article className="pdr-carte" key={p.id} data-poulain={p.id}><h4>{p.nom}</h4>
            <p>{p.type}{p.robe ? ` · ${p.robe}` : ''} · {p.age} an{p.age > 1 ? 's' : ''}, {etapeDeLAge(p.age)}</p>
            <p>{p.personnalite.length ? p.personnalite.join(', ') : 'Aucun trait hérité'}{p.parents.length ? ` · de ${p.parents.join(' et ')}` : ''}</p></article>)
            : <p>Aucun poulain. Le livre ne donne aucune règle de naissance : le meneur la décide (p. 184).</p>}</Rubrique>
        {vue.role === 'mj' && <><Formulaire titre="Préparer une décision d’écurie" bouton="Examiner le changement" champs={[
            { nom: 'cheval', libelle: 'Cheval', options: EMPLACEMENTS.map(e => [e, LIBELLES_DES_EMPLACEMENTS[e]]) },
            { nom: 'operation', libelle: 'Décision', options: [['monter', 'Choisir comme monture du jour'], ['type', 'Renseigner le type'], ['blessure', 'Blessure · points nets après armure'], ['semaine', 'Semaine de repos et guérison'], ['epuisement', 'Test de CON · effort excessif'], ['pansage', 'Test d’Équitation · pansage'], ['marechal', 'Passage au maréchal-ferrant'], ['soins', 'Premiers soins · une blessure'], ['calmer', 'Équitation · calmer le cheval de guerre'], ['harnois', 'Armure du cheval (table 10.7)']] },
            { nom: 'type', libelle: 'Type (pour renseigner)', options: TABLE_DES_CHEVAUX.map(t => [t.nom, t.nom]), facultatif: true },
            { nom: 'harnois', libelle: 'Armure portée (vide : aucune)', options: ARMURES_DE_CHEVAL.map(a => [a.nom, `${a.nom} · +${a.armure}${a.forMinimum ? `, FOR ${a.forMinimum}` : ''}`]), facultatif: true },
            { nom: 'points', libelle: 'Points nets / perte restante de la blessure', type: 'number', min: 0, valeur: 0 },
            { nom: 'round', libelle: 'Round de la blessure', type: 'number', min: 0, valeur: 1 },
            { nom: 'valeur', libelle: 'Valeur de Premiers soins ou d’Équitation', type: 'number', min: 0, max: 100, valeur: 15 },
            { nom: 'blessureId', libelle: 'Référence unique de blessure (soins)', facultatif: true },
            { nom: 'motif', libelle: 'Contexte / décision du MJ', type: 'textarea' },
        ]} soumettre={f => agir({ personnageId, cheval: t(f, 'cheval'), operation: t(f, 'operation'), ...(t(f, 'type') ? { type: t(f, 'type') } : {}), ...(t(f, 'operation') === 'harnois' ? { harnois: t(f, 'harnois') } : {}), points: n(f, 'points'), round: n(f, 'round'), valeur: n(f, 'valeur'), ...(t(f, 'blessureId') ? { blessureId: t(f, 'blessureId') } : {}), motif: t(f, 'motif') })} />
            <Formulaire titre="Élevage · ce qui fait un cheval" bouton="Examiner le changement" champs={[
                { nom: 'cheval', libelle: 'Cheval', options: EMPLACEMENTS.map(e => [e, LIBELLES_DES_EMPLACEMENTS[e]]) },
                { nom: 'operation', libelle: 'Décision', options: [['personnalite', 'Tirer la personnalité (1D3 traits, table 10.5)'], ['robe', 'Noter la robe'], ['age', 'Noter l’âge'], ['tours', 'Noter les tours appris']] },
                { nom: 'robe', libelle: 'Robe', options: robes, facultatif: true },
                { nom: 'age', libelle: 'Âge (ans)', type: 'number', min: 0, max: 40, valeur: 6 },
                ...TOURS.map((tour, i) => ({ nom: `tour-${i}`, libelle: tour, type: 'checkbox' as const })),
                { nom: 'motif', libelle: 'Contexte / décision du MJ', type: 'textarea' },
            ]} soumettre={f => agir({ personnageId, cheval: t(f, 'cheval'), operation: t(f, 'operation'), ...(t(f, 'robe') ? { robe: t(f, 'robe') } : {}), age: n(f, 'age'), tours: TOURS.filter((_, i) => b(f, `tour-${i}`)), motif: t(f, 'motif') })} />
            <Formulaire titre="Naissance d’un poulain" bouton="Faire naître" champs={[
                { nom: 'nom', libelle: 'Nom du poulain' },
                { nom: 'type', libelle: 'Type (destriers de destriers, amble d’amble, p. 184)', options: TABLE_DES_CHEVAUX.map(t => [t.nom, t.nom]) },
                { nom: 'robe', libelle: 'Robe (au choix du meneur)', options: robes, facultatif: true },
                { nom: 'parentA', libelle: 'Premier parent', options: parents },
                { nom: 'parentB', libelle: 'Second parent', options: parents, facultatif: true },
                { nom: 'motif', libelle: 'Contexte / décision du MJ', type: 'textarea' },
            ]} soumettre={f => elever({ operation: 'naissance', personnageId, nom: t(f, 'nom'), type: t(f, 'type'), robe: t(f, 'robe'),
                parents: [t(f, 'parentA'), t(f, 'parentB')].filter(Boolean).map(parentLu), motif: t(f, 'motif') })} />
            {poulains.length > 0 && <><Formulaire titre="Une année passe" bouton="Vieillir les poulains d’un an" champs={[{ nom: 'motif', libelle: 'Contexte (Phase d’hiver…)', type: 'textarea' }]}
                soumettre={f => elever({ operation: 'annee', personnageId, motif: t(f, 'motif') })} />
                <Formulaire titre="Placer un poulain sur la fiche" bouton="Examiner le placement" champs={[
                    { nom: 'poulainId', libelle: 'Poulain', options: poulains.map(p => [p.id, `${p.nom} · ${p.type}, ${p.age} ans`]) },
                    { nom: 'cheval', libelle: 'Ligne de la fiche', options: EMPLACEMENTS.map(e => [e, LIBELLES_DES_EMPLACEMENTS[e]]) },
                    { nom: 'motif', libelle: 'Contexte / décision du MJ', type: 'textarea' },
                ]} soumettre={f => elever({ operation: 'placer', personnageId, poulainId: t(f, 'poulainId'), cheval: t(f, 'cheval'), motif: t(f, 'motif') })} /></>}
            <Rubrique titre="Soins et combat"><p>Premiers soins : une tentative par blessure identifiée. L’identifiant reste utilisé après annulation du bilan. Équitation 15+ recommandée pour soigner un cheval ; sinon examiner l’avis du MJ.</p><p>Une semaine guérit de CON/5. Elle efface la fatigue, jamais l’épuisement définitif. Les dégâts saisis sont déjà réduits par l’armure.</p><p className="pdr-source">Livre du Joueur p. 180–187, 199. Charge, hauteur, plafond d’Équitation et choix de manœuvre restent dans Combat-OS.</p></Rubrique>
            <Rubrique titre="Élevage"><p>Dressage léger à 3 ans, complet à 4 ; monte vers 5, combat vers 6 ; sommet vers 8, déclin vers 15, retraite à 20. Le poulain hérite de chaque trait d’un parent sur 1D6 de 1 à 3. Un poulain placé quitte cette liste quand la fiche est appliquée ; son état repart de zéro.</p>
                <p className="pdr-source">Livre du Joueur p. 184–187 ; table 10.5 : {TABLE_10_5.length} traits, sans effet mécanique.</p></Rubrique></>}
    </>;
}
