import React from 'react';
import {
    ACTIONS_A_LA_RIXE, ACTIONS_AU_MOUVEMENT, actionsEffectives, LIBELLES_DES_ACTIONS, modificateurDeRixe, modificateursDeHauteur, modificateursDesActions, zonesDuTest,
    modificateurDuTir, type ActionDePendragon, type ChoixDePendragon, type OptionsDeRixe, type OptionsDeTir,
} from '../../../dice/systemes/pendragon';

/**
 * **Le test de Pendragon** — 02/12/2026, à la demande de David (« finir le pilote »).
 * Avant de lancer : l'opposition (aucune, une valeur fixe, un adversaire dont le meneur donne
 * la valeur), la règle optionnelle des bonus de critique, et ce que vaut la valeur modifiée —
 * où tombe le critique, où tombe l'échec critique (Livre du joueur, p. 28-31). La difficulté
 * se règle au modificateur commun, au-dessus : elle s'applique à l'Attribut, jamais au dé.
 *
 * 2.2.0 (02/12/2026, « passe à la case d'expérience et au test de Gloire ») : la case « Test de
 * Gloire » lance contre Gloire / 1000 sans Attribut à choisir (p. 34) ; la phrase du bas dit ce que
 * le test fera de la case d'expérience.
 *
 * Traits face aux passions (02/12/2026, « passe aux traits face aux passions ») : l'opposition
 * « Conflit intérieur » oppose le trait ou la passion retenus à une passion ou un trait du même
 * personnage (p. 65, 77) ; quand le trait opposé est Célèbre, la carte rappelle qu'il se teste en
 * premier (p. 63).
 *
 * Actions de combat (02/12/2026, « passe aux actions de combat ») : contre un adversaire, l'action de
 * chacun (p. 137-143) ; leurs modificateurs s'appliquent au jet, Esquiver et Se désengager se lancent
 * contre le Mouvement.
 *
 * Traits dirigés et Obsessions (02/12/2026, « fais le 1 ») : quand le trait du test, ou son opposé, a
 * une ligne « Trait dirigé », une case « Face à … » applique son modificateur (p. 71) et rappelle les
 * effets d'une Obsession (p. 72-73).
 */
const etiquette = 'font-black uppercase tracking-widest text-ui-9 text-app-text/60';
const champ = 'rounded-md border border-app-border/40 bg-app-bg px-2 py-0.5 font-mono text-xs';
const entier = (texte: string) => { const x = Math.trunc(Number(texte)); return Number.isFinite(x) ? x : 0; };

export const PreparationPendragon: React.FC<{
    choix: ChoixDePendragon;
    setChoix: (maj: (c: ChoixDePendragon) => ChoixDePendragon) => void;
    /** La valeur modifiée de l'Attribut retenu. */
    valeur: number;
    /** Le test porte sur une caractéristique : ni effet critique, ni croix. */
    caracteristique: boolean;
    /** La valeur du test de Gloire (Gloire / 1000), quand le pilote nomme la Gloire et qu'elle se lit. */
    valeurDeGloire?: number | null;
    /** Les Attributs que le conflit intérieur peut opposer à celui du test (passions d'un trait, traits d'une passion). */
    interieurs?: readonly { id: string; label: string; valeur: number }[];
    /** Le trait opposé, quand il est Célèbre et l'Attribut du test ne l'est pas (« Couard 17 »). */
    traitCelebre?: string;
    /** Le Mouvement de la fiche, contre lequel se lancent Esquiver et Se désengager (p. 140, 143). */
    mouvement?: number | null;
    /** La Rixe de la fiche, avec laquelle se lancent les actions de rixe (p. 144-147). */
    rixe?: number | null;
    /** L'Équitation de la fiche : Piétiner, Contrôler sa monture, la limite des armes à cheval (p. 139-149). */
    equitation?: number | null;
    /** Les points que le destrier a perdus pendant ce combat, d'après sa fiche (p. 181). */
    perdusDuDestrier?: number;
    /** La monture du jour de l'écurie (02/12/2026, § 309) : son nom, entraînée ou non, son malus de pansage. */
    monture?: { nom: string; entrainee: boolean; pansage: number };
    /** Les traits dirigés qui touchent le trait du test : leur ligne, ce qu'ils lui font, l'effet d'une Obsession. */
    diriges?: readonly { ligne: number; cible: string; effet: string; rappel?: string }[];
    /** Un rappel du livre sur l'Attribut retenu (Égoïste au-delà de 20 : l'Avarice, p. 72). */
    rappel?: string;
    /** L'Inspiration en cours (p. 76-78) : ce qu'elle est, à quoi elle est liée, ce qu'elle fait à ce test. */
    inspiration?: {
        texte: string; liee?: string; effet?: number; peutLier: boolean; lier: boolean;
        setLier: (v: boolean) => void; finir?: () => void;
    };
}> = ({ choix, setChoix, valeur, caracteristique, valeurDeGloire, interieurs = [], traitCelebre, mouvement, rixe, equitation, perdusDuDestrier = 0, monture, diriges = [], rappel, inspiration }) => (
    <div data-preparation-pendragon className="flex flex-col gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3">
            {valeurDeGloire !== undefined && (
                <label className="flex items-center gap-1" title="Un d20 contre la Gloire divisée par 1000, arrondie : 3755 points, 4 ou moins (p. 34). Sans Attribut ni case d’expérience.">
                    <input type="checkbox" aria-label="Test de Gloire" checked={choix.testDeGloire} disabled={valeurDeGloire === null}
                        onChange={e => setChoix(c => ({ ...c, testDeGloire: e.target.checked }))} />
                    Test de Gloire{valeurDeGloire !== null ? ` (${valeurDeGloire})` : ' (Gloire non saisie)'}
                </label>
            )}
            {/* Les chevaux (02/12/2026, « passe aux chevaux ») : p. 139-150. */}
            {!choix.testDeGloire && (
                <label className="flex items-center gap-1" title="À cheval, la valeur de base d’une arme ne dépasse pas l’Équitation ; les modificateurs s’ajoutent ensuite (p. 149). Contre un adversaire à pied : +5/−5 (p. 147).">
                    <input type="checkbox" aria-label="À cheval" checked={!!choix.montures?.personnage}
                        onChange={e => setChoix(c => ({ ...c, montures: { personnage: e.target.checked, adversaire: !!c.montures?.adversaire }, ...(e.target.checked ? {} : { controlerSaMonture: false }) }))} />
                    À cheval{typeof equitation === 'number' ? ` (Équitation ${equitation})` : ''}{monture && choix.montures?.personnage ? ` — ${monture.nom}${monture.entrainee ? '' : ', non entraîné au combat'}${monture.pansage ? `, pansage ${monture.pansage}` : ''}` : ''}
                </label>
            )}
            {!choix.testDeGloire && choix.montures?.personnage && (
                <label className="flex items-center gap-1" title="Un test d’Équitation sans opposition au début du tour : obligatoire sur une monture non entraînée, ou blessée de 5 points ou plus (p. 139, 181).">
                    <input type="checkbox" aria-label="Contrôler sa monture" checked={!!choix.controlerSaMonture}
                        onChange={e => setChoix(c => ({ ...c, controlerSaMonture: e.target.checked, ...(e.target.checked ? { tirADistance: false, zigzag: false } : {}) }))} />
                    Contrôler sa monture
                </label>
            )}
            {choix.controlerSaMonture && (
                <>
                    <label className="flex items-center gap-1">
                        <input type="checkbox" aria-label="Monture non entraînée" checked={choix.montureNonEntrainee ?? (monture ? !monture.entrainee : false)}
                            onChange={e => setChoix(c => ({ ...c, montureNonEntrainee: e.target.checked }))} />
                        Monture non entraînée (−5)
                    </label>
                    <label className="flex items-center gap-1" title="Les points de vie que le cheval a perdus pendant ce combat, en pénalité (p. 139, 181).">Points perdus par le cheval
                        <input aria-label="Points perdus par le cheval" type="number" min={0} value={choix.pointsPerdusDuCheval ?? perdusDuDestrier}
                            className={`w-14 ${champ}`} onChange={e => setChoix(c => ({ ...c, pointsPerdusDuCheval: Math.max(0, entier(e.target.value)) }))} />
                    </label>
                </>
            )}
            {/* Le tir à distance et le zigzag (02/12/2026, « passe aux actions à distance » ; p. 143, 151-153). */}
            {!choix.testDeGloire && !choix.controlerSaMonture && (
                <label className="flex items-center gap-1" title="Un test d’arme de jet sans opposition : réussi, les dégâts de l’arme, ni bouclier ni parade contre lui (p. 151-152).">
                    <input type="checkbox" aria-label="Tir à distance" checked={!!choix.tirADistance}
                        onChange={e => setChoix(c => ({ ...c, tirADistance: e.target.checked, ...(e.target.checked ? { zigzag: false } : {}) }))} />
                    Tir à distance
                </label>
            )}
            {!choix.testDeGloire && !choix.controlerSaMonture && !choix.tirADistance && (
                <label className="flex items-center gap-1" title="Un test de Mouvement sans opposition avant le tir adverse ; au pas, contre les projectiles seulement (p. 143).">
                    <input type="checkbox" aria-label="Se mouvoir en zigzag" checked={!!choix.zigzag} onChange={e => setChoix(c => ({ ...c, zigzag: e.target.checked }))} />
                    Se mouvoir en zigzag
                </label>
            )}
            {choix.zigzag && !choix.tirADistance && !choix.controlerSaMonture && (
                <label className="flex items-center gap-1">
                    <input type="checkbox" aria-label="Sans armure" checked={!!choix.sansArmure} onChange={e => setChoix(c => ({ ...c, sansArmure: e.target.checked }))} />
                    Sans armure (+5)
                </label>
            )}
            {!seul(choix) && <label className="flex items-center gap-1"><span className={etiquette}>Opposition</span>
                <select aria-label="Opposition" value={choix.opposition} className={champ}
                    onChange={e => setChoix(c => ({ ...c, opposition: e.target.value as ChoixDePendragon['opposition'] }))}>
                    <option value="aucune">Aucune</option>
                    <option value="fixe">Valeur fixe (porte, poison…)</option>
                    <option value="adversaire">Un adversaire</option>
                    {(interieurs.length > 0 || choix.opposition === 'interieur') && <option value="interieur">Conflit intérieur</option>}
                </select>
            </label>}
            {!seul(choix) && choix.opposition === 'interieur' && (
                <label className="flex items-center gap-1" title="Le trait ou la passion du même personnage qui s’y oppose : les deux se lancent, celui qui l’emporte décide (p. 65, 77).">
                    Contre
                    <select aria-label="Attribut du conflit intérieur" value={choix.champInterieur ?? ''} className={champ}
                        onChange={e => {
                            const choisi = interieurs.find(i => i.id === e.target.value);
                            setChoix(c => ({ ...c, champInterieur: choisi?.id, libelleInterieur: choisi?.label, valeurAdverse: choisi?.valeur ?? c.valeurAdverse }));
                        }}>
                        <option value="">— choisir —</option>
                        {interieurs.map(i => <option key={i.id} value={i.id}>{i.label} ({i.valeur})</option>)}
                    </select>
                </label>
            )}
            {!seul(choix) && (choix.opposition === 'fixe' || choix.opposition === 'adversaire') && (
                <label className="flex items-center gap-1"
                    title={choix.opposition === 'fixe'
                        ? 'Il faut réussir ET dépasser cette valeur ; à valeur égale ou inférieure, seul un critique l’emporte (p. 29).'
                        : 'La valeur modifiée de l’Attribut adverse : son d20 se lance avec le vôtre (p. 28).'}>
                    {choix.opposition === 'fixe' ? 'Valeur fixe' : 'Valeur adverse'}
                    <input aria-label={choix.opposition === 'fixe' ? 'Valeur fixe' : 'Valeur adverse'} type="number" value={choix.valeurAdverse}
                        className={`w-14 ${champ}`} onChange={e => setChoix(c => ({ ...c, valeurAdverse: entier(e.target.value) }))} />
                </label>
            )}
            {!seul(choix) && choix.opposition === 'adversaire' && (
                <label className="flex items-center gap-1" title="Règle optionnelle : deux bonus de critique opposés se réduisent du plus petit (p. 31).">
                    <input type="checkbox" checked={choix.reduireLesBonus} onChange={e => setChoix(c => ({ ...c, reduireLesBonus: e.target.checked }))} />
                    Réduire les bonus de critique
                </label>
            )}
        </div>
        {choix.tirADistance && !choix.controlerSaMonture && <OptionsDuTir choix={choix} setChoix={setChoix} />}
        {choix.controlerSaMonture && (
            <span data-controle-pendragon className="text-app-text/60">Contrôler sa monture : un test d’Équitation sans opposition{typeof equitation === 'number' ? ` (${equitation})` : ' (non saisie sur la fiche)'} ; succès, une autre action ce tour ; échec, aucune (p. 139).</span>
        )}
        {!seul(choix) && choix.opposition === 'adversaire' && <ActionsDePendragon choix={choix} setChoix={setChoix} mouvement={mouvement} rixe={rixe} equitation={equitation}
            montureEntrainee={monture?.entrainee ?? true} />}
        {inspiration && !choix.testDeGloire && (
            <div data-inspiration-en-cours className="flex flex-wrap items-center gap-2"
                title="Le bonus va à une seule compétence ou un seul trait, au choix, tant que dure la situation ; sur un trait, l’opposé baisse d’autant (p. 76-78).">
                <span><span className={etiquette}>Inspiration</span> {inspiration.texte}
                    {inspiration.liee ? ` — liée à ${inspiration.liee}` : ' — à lier'}
                    {inspiration.effet ? ` : ${inspiration.effet > 0 ? '+' : ''}${inspiration.effet} à ce test` : ''}</span>
                {inspiration.peutLier && (
                    <label className="flex items-center gap-1">
                        <input type="checkbox" aria-label="Appliquer l’Inspiration à ce test" checked={inspiration.lier} onChange={e => inspiration.setLier(e.target.checked)} />
                        l’appliquer à ce test
                    </label>
                )}
                {inspiration.finir && (
                    <button type="button" data-fin-inspiration onClick={inspiration.finir}
                        className="rounded border border-app-border/60 px-2 py-0.5 hover:border-accent/50 hover:text-accent">Fin de l’Inspiration</button>
                )}
            </div>
        )}
        {diriges.length > 0 && !choix.testDeGloire && (
            <div data-traits-diriges-pendragon className="flex flex-col gap-1">
                {diriges.map(d => (
                    <label key={d.ligne} className="flex items-center gap-1" title="Face à sa cible, le trait dirigé s’ajoute au trait et le trait opposé baisse d’autant (p. 71).">
                        <input type="checkbox" aria-label={`Face à ${d.cible || 'sa cible'}`} checked={choix.faceA === d.ligne}
                            onChange={e => setChoix(c => ({ ...c, faceA: e.target.checked ? d.ligne : undefined }))} />
                        Face à {d.cible || 'sa cible'} : {d.effet}
                    </label>
                ))}
                {diriges.filter(d => d.rappel && choix.faceA === d.ligne).map(d => <span key={`r${d.ligne}`} className="text-app-text/60">{d.rappel}</span>)}
            </div>
        )}
        <span data-zones-pendragon className="text-app-text/60">
            {traitCelebre && !choix.testDeGloire && <span data-trait-celebre-pendragon className="block">⚠ {traitCelebre} est Célèbre : c’est lui que le livre fait tester en premier (p. 63).</span>}
            {rappel && !choix.testDeGloire && <span data-rappel-pendragon className="block">⚠ {rappel}</span>}
            {zonesDuTest(valeur)}
            {choix.testDeGloire ? ' Test de Gloire : aucune case ne se coche (p. 34).'
                : caracteristique ? ' Caractéristique : le critique et l’échec critique n’y ont pas d’effet propre, et on ne coche pas (p. 28).'
                : ' Un critique coche la case de l’Attribut (p. 28).'}
        </span>
    </div>
);

/** Un test sans opposition : Contrôler sa monture, le tir à distance, le zigzag (p. 139, 143, 151). */
const seul = (c: ChoixDePendragon) => !!(c.controlerSaMonture || c.tirADistance || c.zigzag);

/** Les modificateurs du tir (p. 151-153, table 9.4) et ce qu'ils font à la compétence. */
const OptionsDuTir: React.FC<{ choix: ChoixDePendragon; setChoix: (maj: (c: ChoixDePendragon) => ChoixDePendragon) => void }> = ({ choix, setChoix }) => {
    const t = choix.tir ?? {};
    const maj = (m: Partial<OptionsDeTir>) => setChoix(c => ({ ...c, tir: { ...c.tir, ...m } }));
    const menu = <K extends keyof OptionsDeTir>(cle: K, libelle: string, options: [string, string][], lire: (v: string) => OptionsDeTir[K]) => (
        <label className="flex items-center gap-1"><span className={etiquette}>{libelle}</span>
            <select aria-label={libelle} value={String(t[cle] ?? options[0]![0])} className={champ} onChange={e => maj({ [cle]: lire(e.target.value) } as Partial<OptionsDeTir>)}>
                {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
        </label>
    );
    const case_ = (cle: 'immobile' | 'surprise' | 'volee' | 'armeLancee', libelle: string, titre: string) => (
        <label className="flex items-center gap-1" title={titre}>
            <input type="checkbox" aria-label={libelle} checked={!!t[cle]} onChange={e => maj({ [cle]: e.target.checked })} />{libelle}
        </label>
    );
    const total = modificateurDuTir(t);
    return (
        <div data-options-du-tir className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
                {menu('portee', 'Portée', [['courte', 'Courte (< 30 m)'], ['moyenne', 'Moyenne (31-100 m, −5)'], ['longue', 'Longue (101-200 m, −10)']], v => v as OptionsDeTir['portee'])}
                {menu('bouclier', 'Bouclier de la cible', [['0', 'Aucun ou petit'], ['-5', 'Moyen (−5)'], ['-10', 'Grand (−10)']], v => Number(v) as OptionsDeTir['bouclier'])}
                {menu('couvert', 'Couvert', [['0', 'Aucun'], ['-5', 'Léger (−5)'], ['-10', 'Moyen (−10)'], ['-15', 'Important (−15)']], v => Number(v) as OptionsDeTir['couvert'])}
                {menu('vent', 'Vent', [['0', 'Brise légère'], ['-5', 'Intermittent (−5)'], ['-10', 'Fort et constant (−10)']], v => Number(v) as OptionsDeTir['vent'])}
                {menu('zigzag', 'La cible zigzague', [['0', 'Non'], ['-5', 'Succès (−5)'], ['-10', 'Critique (−10)']], v => Number(v) as OptionsDeTir['zigzag'])}
            </div>
            <div className="flex flex-wrap items-center gap-3">
                {case_('armeLancee', 'Arme lancée', 'Le vent n’affecte pas une arme lancée à la main (p. 153).')}
                {case_('immobile', 'Cible immobile', 'Réduit de 5 les pénalités de distance (p. 152).')}
                {case_('surprise', 'Surprise (+5)', 'La cible n’est pas prête au combat (p. 152).')}
                {case_('volee', 'Volée', 'Deux tirs dans le tour, chacun à la moitié de la compétence ; le second se lance sous le résultat (p. 151).')}
            </div>
            <span className="text-app-text/60">Tir à distance : {total ? `${total > 0 ? '+' : ''}${total} à la compétence` : 'aucun modificateur'}{t.volee ? ', après l’avoir divisée par deux' : ''} ; réussi, les dégâts de l’arme, l’armure seule les arrête (p. 152).</span>
        </div>
    );
};

const ACTIONS: ActionDePendragon[] = ['attaquer', 'outrance', 'defendre', 'esquiver', 'desengager', 'desarmer', 'retenir', 'charge',
    'mainsNues', 'percuter', 'saisir', 'liberer', 'pietiner', 'planter', 'harponner'];

/** Les deux menus d'action et ce qu'ils changent (p. 137-147). */
const ActionsDePendragon: React.FC<{
    choix: ChoixDePendragon;
    setChoix: (maj: (c: ChoixDePendragon) => ChoixDePendragon) => void;
    mouvement?: number | null;
    rixe?: number | null;
    equitation?: number | null;
    montureEntrainee?: boolean;
}> = ({ choix, setChoix, mouvement, rixe, equitation, montureEntrainee = true }) => {
    const effectives = actionsEffectives(choix.action, choix.actionAdverse);
    // Les options de rixe ne comptent que pour l'action qui les porte (p. 145-146).
    const m = modificateursDesActions(effectives.personnage, effectives.adversaire, choix.rixe, choix.montures);
    const h = modificateursDeHauteur(choix.montures, effectives.personnage, effectives.adversaire);
    const deRixe = modificateurDeRixe(effectives.personnage, choix.rixe);
    const options = (maj: Partial<OptionsDeRixe>) => setChoix(c => ({ ...c, rixe: { ...c.rixe, ...maj } }));
    const rixeDite = `${typeof rixe === 'number' ? ` (${rixe})` : ' (non saisie sur la fiche)'}`;
    const menu = (cote: 'action' | 'actionAdverse', libelle: string) => (
        <label className="flex items-center gap-1"><span className={etiquette}>{libelle}</span>
            <select aria-label={libelle} value={choix[cote] ?? 'attaquer'} className={champ}
                onChange={e => setChoix(c => ({ ...c, [cote]: e.target.value as ActionDePendragon }))}>
                {ACTIONS.map(a => <option key={a} value={a}>{LIBELLES_DES_ACTIONS[a]}</option>)}
            </select>
        </label>
    );
    const rappels = [
        effectives.annulees ? 'Attaque à outrance contre Se défendre : les deux s’annulent, le tour se résout normalement (p. 138).' : '',
        m.personnage ? `Votre valeur : ${m.personnage > 0 ? '+' : ''}${m.personnage} (${[
            effectives.personnage === 'defendre' ? 'se défendre +10' : '',
            effectives.adversaire === 'outrance' && !ACTIONS_AU_MOUVEMENT.includes(effectives.personnage) ? 'contre l’outrance +5' : '',
            effectives.personnage === 'liberer' ? 'se libérer −10' : '',
            effectives.adversaire === 'liberer' ? 'il se libère : +10' : '',
            deRixe ? `${LIBELLES_DES_ACTIONS[effectives.personnage]} ${deRixe > 0 ? '+' : ''}${deRixe}` : '',
            effectives.adversaire === 'pietiner' ? 'piétiné −5' : '',
            h.personnage ? `hauteur ${h.personnage > 0 ? '+' : ''}${h.personnage}` : '',
        ].filter(Boolean).join(', ')}).` : '',
        m.adversaire ? `Valeur adverse : ${m.adversaire > 0 ? '+' : ''}${m.adversaire} (${[
            effectives.adversaire === 'defendre' ? 'se défendre +10' : '',
            effectives.personnage === 'outrance' && !ACTIONS_AU_MOUVEMENT.includes(effectives.adversaire) ? 'contre l’outrance +5' : '',
            effectives.adversaire === 'liberer' ? 'se libérer −10' : '',
            effectives.personnage === 'liberer' ? 'vous vous libérez : +10' : '',
            effectives.personnage === 'pietiner' ? 'piétiné −5' : '',
            h.adversaire ? `hauteur ${h.adversaire > 0 ? '+' : ''}${h.adversaire}` : '',
        ].filter(Boolean).join(', ')}).` : '',
        ACTIONS_A_LA_RIXE.includes(effectives.personnage) ? `${LIBELLES_DES_ACTIONS[effectives.personnage]} se lance avec la Rixe${rixeDite}, et coche sa case (p. 144).` : '',
        ACTIONS_A_LA_RIXE.includes(effectives.adversaire) ? 'Valeur adverse : sa Rixe (p. 144).' : '',
        effectives.personnage === 'percuter' || effectives.adversaire === 'percuter' ? 'Percuter : à pied seulement ; de loin, attention à « Planter sa lance » (p. 145).' : '',
        effectives.adversaire === 'percuter' ? 'S’il percute de loin (+5), au corps à corps (−5) ou au bouclier (+5) : à régler à la valeur adverse (p. 145).' : '',
        effectives.adversaire === 'saisir' ? 'S’il saisit à une main : −5, à régler à la valeur adverse (p. 146).' : '',
        effectives.personnage === 'saisir' || effectives.adversaire === 'saisir' ? 'Saisir : gagnant, une action de la table 7.3 se choisit dans le tour de combat (p. 146).' : '',
        // Les chevaux (02/12/2026, « passe aux chevaux »).
        effectives.personnage === 'pietiner' ? `Piétiner se lance avec l’Équitation${typeof equitation === 'number' ? ` (${equitation})` : ' (non saisie sur la fiche)'}, sur un cheval entraîné au combat, contre un adversaire au sol ; sans bonus de hauteur (p. 141).` : '',
        effectives.adversaire === 'pietiner' ? 'Valeur adverse : son Équitation (p. 141).' : '',
        // L'écurie (02/12/2026) : la monture du jour n'est pas un cheval de guerre.
        !montureEntrainee && (effectives.personnage === 'pietiner' || effectives.personnage === 'charge')
            ? `⚠ ${LIBELLES_DES_ACTIONS[effectives.personnage]} demande un cheval entraîné au combat : la monture du jour ne l’est pas (p. 139, 141, 180).` : '',
        effectives.personnage === 'pietiner' && !choix.montures?.personnage ? '⚠ Piétiner suppose d’être à cheval : cochez « À cheval ».' : '',
        choix.montures?.personnage && (effectives.personnage === 'esquiver' || effectives.personnage === 'percuter') ? `⚠ ${LIBELLES_DES_ACTIONS[effectives.personnage]} ne se fait qu’à pied (p. 140, 145).` : '',
        choix.montures?.personnage && !choix.montures.adversaire ? 'À cheval, une arme autre qu’une lance ne frappe pas un adversaire au sol (p. 147).' : '',
        choix.montures?.adversaire && !choix.montures.personnage ? 'Contre un cavalier, une lance ou une hallebarde tenue à deux mains ignore la pénalité de hauteur : à rendre au modificateur (p. 147).' : '',
        // Planter sa lance et Harponner (02/12/2026, p. 141-142).
        effectives.personnage === 'planter' ? `Planter sa lance se lance avec la Lance, à pied, à distance longue ; contre une charge seulement — sinon, une attaque ordinaire (p. 142).` : '',
        effectives.adversaire === 'planter' ? 'Valeur adverse : sa Lance (p. 142).' : '',
        effectives.personnage === 'planter' && effectives.adversaire !== 'charge' ? '⚠ L’adversaire ne charge pas : la lance plantée comptera comme une attaque ordinaire.' : '',
        effectives.personnage === 'harponner' ? 'Harponner : à pied, avec une arme à croc (vouge, épée longue tenue à l’envers, faux…), hors du contact ; gagné, aucun dégât, mais un test de FOR qui fait tomber (p. 141).' : '',
        choix.montures?.personnage && (effectives.personnage === 'planter' || effectives.personnage === 'harponner') ? `⚠ ${LIBELLES_DES_ACTIONS[effectives.personnage]} ne se fait qu’à pied (p. 141-142).` : '',
        effectives.personnage === 'esquiver' || effectives.personnage === 'desengager'
            ? `${LIBELLES_DES_ACTIONS[effectives.personnage]} se lance contre le Mouvement${typeof mouvement === 'number' ? ` (${mouvement})` : ' (non saisi sur la fiche)'}${effectives.personnage === 'esquiver' ? ', à pied seulement' : ', celui de la monture si l’on est à cheval'} (p. ${effectives.personnage === 'esquiver' ? 140 : 143}).` : '',
        effectives.adversaire === 'esquiver' || effectives.adversaire === 'desengager' ? 'Valeur adverse : son Mouvement (p. 140, 143).' : '',
        effectives.personnage === 'charge' || effectives.adversaire === 'charge'
            ? 'Charge montée : la valeur est la plus petite de Charge et de la compétence d’arme (hors lance), jamais au-dessus de l’Équitation ; lance couchée +5 contre une arme qui n’est pas longue — à régler au modificateur (p. 139).' : '',
        effectives.personnage === 'retenir' ? 'Retenir ses coups : la moitié ou les dés en moins se choisissent dans le tour de combat (p. 142).' : '',
    ].filter(Boolean);
    return (
        <div data-actions-pendragon className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-3">
                {menu('action', 'Action')}
                {menu('actionAdverse', 'Action adverse')}
                <label className="flex items-center gap-1">
                    <input type="checkbox" aria-label="Adversaire à cheval" checked={!!choix.montures?.adversaire}
                        onChange={e => setChoix(c => ({ ...c, montures: { personnage: !!c.montures?.personnage, adversaire: e.target.checked } }))} />
                    Adversaire à cheval
                </label>
                {effectives.personnage === 'percuter' && (
                    <>
                        <label className="flex items-center gap-1"><span className={etiquette}>Depuis</span>
                            <select aria-label="Distance de la percussion" value={choix.rixe?.distance ?? 'normale'} className={champ}
                                onChange={e => options({ distance: e.target.value as OptionsDeRixe['distance'] })}>
                                <option value="rapproche">Combat rapproché (−5)</option>
                                <option value="normale">Distance normale</option>
                                <option value="longue">Distance longue (+5)</option>
                            </select>
                        </label>
                        <label className="flex items-center gap-1">
                            <input type="checkbox" aria-label="Percuter au bouclier" checked={!!choix.rixe?.bouclier} onChange={e => options({ bouclier: e.target.checked })} />
                            Au bouclier (+5)
                        </label>
                    </>
                )}
                {effectives.personnage === 'planter' && (
                    <label className="flex items-center gap-1" title="À une main, le bouclier protège encore ; à deux mains, +2D6 aux dégâts, sans bouclier (p. 142).">
                        <input type="checkbox" aria-label="Lance à deux mains" checked={!!choix.lanceADeuxMains} onChange={e => setChoix(c => ({ ...c, lanceADeuxMains: e.target.checked }))} />
                        À deux mains (+2D6)
                    </label>
                )}
                {effectives.personnage === 'saisir' && (
                    <label className="flex items-center gap-1">
                        <input type="checkbox" aria-label="Saisir à une main" checked={!!choix.rixe?.uneMain} onChange={e => options({ uneMain: e.target.checked })} />
                        À une main (−5)
                    </label>
                )}
            </div>
            {rappels.map(r => <span key={r} className="text-app-text/60">{r}</span>)}
        </div>
    );
};
