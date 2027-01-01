import React from 'react';
import { Save, FolderOpen, Layers, FileText, Trash2, Lock, BookOpen, Eye, Heart, Sparkles, Package, Tablet, PenTool, Plus, Check, X } from 'lucide-react';
import { etatDuPhysique, physiqueActuel } from '../../dice/systemes/potentielGarde';
import { fractionDeVie } from '../../combat/logic/SanteDuCombattant';
import { ficheDeTravellerAlignee } from '../../combat/logic/physiqueDeTraveller';
import { piloteDuPersonnage } from '../logic/piloteDuPersonnage';
import { identiteDuPersonnage } from '../../ai/identiteDuPersonnage';
import { plafondDuChamp } from '../logic/plafondDuChamp';
import { useImageStore } from '../../image/useImageStore';
import { gmToast } from '../../../stores/useToastStore';
import { gmConfirm } from '../../../stores/useModalStore';
import { MediaBrowser } from '../../../components/MediaBrowser';
import AIPromptOverlay from '../../ai/components/AIPromptOverlay';
import { 
    FieldGauge, FieldNumber, FieldText, 
    FieldCheckbox, FieldSelect, FieldTextarea, FieldRating 
} from './fields/SheetFields';
import { useCharacterEditor } from '../hooks/useCharacterEditor';
import PanneauDeJet from './PanneauJetDeFiche';
import { PanneauFatigueVoyageur } from './PanneauFatigueVoyageur';
import { PanneauSanteVoyageur } from './PanneauSanteVoyageur';
import { PanneauTachesVoyageur } from './PanneauTachesVoyageur';
import { PanneauReposVoyageur } from './PanneauReposVoyageur';
import { PanneauProgressionVoyageur } from './PanneauProgressionVoyageur';
import { PanneauHautReveVoyageur } from './PanneauHautReveVoyageur';
import SuiviBladeRunner from './fields/SuiviBladeRunner';
import { PanneauRecoursVoyageur } from './PanneauRecoursVoyageur';
import { PanneauAstrologieVoyageur } from './PanneauAstrologieVoyageur';
import ChampDuReferentiel from './fields/ChampDuReferentiel';
import { EcartDeJeuDuPersonnage } from './EcartDeJeuDuPersonnage';
import { useSessionOSStore } from '../useSessionOSStore';
import { useSheetCalculator } from '../hooks/useSheetCalculator';
import { Calculator, Dices } from 'lucide-react';
import OngletsDeLaFiche from './OngletsDeLaFiche';
import { CarteDuJeu } from './fields/EtapesDuJet';
import { AttributsCalculesRuneQuest, MagieEtProgressionRuneQuest } from './fields/CartesRuneQuest';
import { SaisonRuneQuest } from './fields/SaisonRuneQuest';
import { MaximaDegenesis } from './fields/MaximaDegenesis';
import { SporulationEtBrulureDegenesis } from './fields/SporulationEtBrulureDegenesis';
import { SanteEtCoherenceShadowrun, MatriceShadowrun } from './fields/CartesShadowrun';
import { PlanificationShadowrun, RiggingShadowrun } from './fields/OperationsShadowrun';
import { SanteCoc } from './fields/CartesCoc';
import { consignerLeJet } from '../../journal/consignerLeJet';
import FicheHote from '../../fiches/FicheHote';
import { useCorrespondanceDuJeu } from '../../fiches/useCorrespondanceDuJeu';
import { ressourcesDeLaTable } from '../../table/reservesDuGroupe';
import type { Rapprochement } from '../../fiches/rapprochementDeLaFiche';
import type { SheetField } from '../../../data/defaultSheetTemplates';
import type { PlayerCharacter } from '../store/types';
import { PanneauRepriseVoyageur } from './PanneauRepriseVoyageur';
import { PanneauRepriseDeFiche } from './PanneauRepriseDeFiche';
import { estUneFicheDeVoyageur, lireFicheDeVoyageur, calculDeVoyageurHorsTable, CALCULS_DU_VOYAGEUR, CLE_REPRISE } from '../logic/ficheDeVoyageur';
import { avecOrigine } from '../logic/origineDesModifications';
import { champsDEquipement, objetsPortes, sectionDuCatalogue as sectionAvecLeCatalogue } from '../../equipement/equiperLaFiche';
import PrendreDansLeCatalogue from './PrendreDansLeCatalogue';
import AtoutsTorgDeLaFiche from './AtoutsTorgDeLaFiche';
import { IconeDuChamp } from '../../../components/socle/IconeDuChamp';


// --- Sub-components ---
const FieldFormula: React.FC<{
    field: SheetField;
    value: number;
}> = ({ field, value }) => (
    <div className="flex items-center justify-between p-3 bg-accent/5 rounded-xl border border-accent/20 shadow-inner group">
        <label className="text-ui-10 font-black uppercase tracking-widest text-accent/60 flex items-center gap-2">
            <Calculator size={12} className="group-hover:rotate-12 transition-transform" />
            <IconeDuChamp nom={field.icone} />{field.label}
        </label>
        <div className="flex items-center gap-2">
            <span className="text-ui-11 font-black text-app-text bg-accent/20 px-3 py-1 rounded-lg border border-accent/10 min-w-[3rem] text-center font-mono">
                {value}
            </span>
        </div>
    </div>
);

type OngletDuMeneur = 'formulaire' | 'test' | 'fiche';

// --- Main Component ---

const CharacterSheetEditor: React.FC = () => {
    const editor = useCharacterEditor();

    /**
     * Le pilote de la campagne du personnage, pour savoir comment on lance.
     *
     * Le panneau de jet n'apparaît que si ce pilote **décrit ses jets**. Un
     * système sans descripteur garde sa fiche telle quelle : mieux vaut pas de
     * bouton qu'un bouton qui lancerait n'importe quoi.
     */
    const { campaigns, activeCampaignId, customGameDrivers, updateCharacter } = useSessionOSStore();

    /**
     * **Le pilote du PERSONNAGE, pas celui de la campagne ouverte.**
     *
     * La règle et son histoire vivent dans `piloteDuPersonnage` : la fiche de
     * la tablette en a besoin mot pour mot, et deux copies auraient fini par
     * diverger sans que rien ne les compare.
     */
    const piloteDeLaFiche = React.useMemo(
        () => piloteDuPersonnage(editor.character, campaigns, customGameDrivers, activeCampaignId),
        [campaigns, activeCampaignId, customGameDrivers, editor.character],
    );
    /** Le style de son jeu, montré dans la fenêtre du portrait : celui qui partira (2026-12-11). */
    const identiteDuPortrait = React.useMemo(
        () => identiteDuPersonnage(editor.character, campaigns, customGameDrivers, activeCampaignId),
        [campaigns, activeCampaignId, customGameDrivers, editor.character],
    );

    /**
     * **La fiche porte-t-elle déjà la santé ?**
     *
     * Quand le pilote déclare `combat.santeDeDepart`, le plafond se lit sur un
     * champ de la fiche et `useCharacterEditor` le recalcule à chaque
     * enregistrement. Le proposer aussi à la saisie ici donnerait deux endroits
     * pour un seul nombre — et celui-ci perdrait toujours.
     */
    const santeSuitLaFiche = !!piloteDeLaFiche?.combat?.santeDeDepart?.trim();

    /**
     * « Prendre dans le catalogue » (§ 203, étape D, 02/11/2026) : le bouton se
     * pose sur la section qui porte le champ des armes, ou de la protection, que
     * le pilote déclare — jamais sur une section nommée en dur. Sans catalogue,
     * ou sans ces champs, il n'y a pas de bouton.
     */
    const [prendreDansLeCatalogue, setPrendreDansLeCatalogue] = React.useState(false);
    const sectionDuCatalogue = React.useMemo(
        () => sectionAvecLeCatalogue(piloteDeLaFiche, editor.template?.sections),
        [piloteDeLaFiche, editor.template],
    );
    // Ce que le personnage porte (§ 203, étape E) : le panneau de jet en rappelle les effets.
    const objetsDuPersonnage = React.useMemo(
        () => objetsPortes(piloteDeLaFiche?.catalogue, editor.character?.inventoryItems ?? [], champsDEquipement(piloteDeLaFiche ?? undefined),
            { ...editor.character?.sheetData, ...editor.localData }),
        [piloteDeLaFiche, editor.character, editor.localData],
    );

    const { evaluateFormula } = useSheetCalculator(editor.character as PlayerCharacter | null, editor.template, editor.localData);
    const [isAddingItem, setIsAddingItem] = React.useState(false);
    const [newItemName, setNewItemName] = React.useState('');

    /**
     * **Les onglets : le formulaire, le test, la fiche HTML du jeu.**
     *
     * Le test avait sa place en tête du formulaire, et la fiche du jeu le
     * rendait inaccessible ; David l'a voulu dans un onglet (2026-10-22).
     *
     * Deux façons de voir le même personnage, jamais deux vérités : la fiche
     * fait foi, et ce qu'elle impose redescend dans `sheetData` par
     * `updateCharacter`. Le formulaire ci-dessous se réaligne tout seul —
     * `useCharacterEditor` relit ses valeurs quand le personnage change.
     */
    const [onglet, setOnglet] = React.useState<OngletDuMeneur>('formulaire');
    const [ficheDejaOuverte, setFicheDejaOuverte] = React.useState(false);
    const correspondance = useCorrespondanceDuJeu(editor.character as PlayerCharacter | null);

    // Une fiche s'ouvre sur son formulaire (choix de David, 2026-10-22).
    const idDuPersonnage = editor.character?.id;
    React.useEffect(() => { setOnglet('formulaire'); }, [idDuPersonnage]);

    const choisirLOnglet = (choix: OngletDuMeneur) => {
        if (choix !== 'fiche') { setOnglet(choix); return; }
        const ouvrir = () => {
            setOnglet('fiche');
            setFicheDejaOuverte(true);
        };
        /*
          **Ce qui n'est pas sauvegardé ne part pas vers la fiche du jeu** (David,
          2026-10-17). On le propose au moment d'y aller, plutôt que de laisser
          croire à une fiche qui ne suit pas.
        */
        if (onglet !== 'fiche' && editor.aDesChangements) {
            gmConfirm(
                'Des changements de ce formulaire ne sont pas sauvegardés : la fiche du jeu ne les verra pas. Les sauvegarder avant de l’ouvrir ?',
                () => { editor.handleSave(); ouvrir(); },
                ouvrir,
                'Sauvegarder et ouvrir',
                'Ouvrir sans sauvegarder',
            );
            return;
        }
        ouvrir();
    };

    const lierLaFiche = (ficheId: string) => {
        if (editor.character && editor.selectedPlayer) {
            updateCharacter(editor.selectedPlayer.id, editor.character.id, { ficheId });
        }
    };

    /** Ce que la fiche impose. Une seule écriture, pour que le store ne tourne qu'une fois. */
    const appliquerLeRapprochement = (releve: Rapprochement) => {
        const pj = editor.character;
        if (!pj || !editor.selectedPlayer) return;
        updateCharacter(editor.selectedPlayer.id, pj.id, {
            // TRV-A3 (27/11/2026) : une valeur venue de la fiche HTML arrive alignée (MD, total, maxima).
            sheetData: ficheDeTravellerAlignee(piloteDeLaFiche, { ...pj.sheetData, ...releve.aEcrire }),
            // Description, notes : ils vivent sur le personnage, pas dans la fiche.
            ...(releve.narratifAEcrire ?? {}),
            ...(releve.inventoryItems ? { inventoryItems: releve.inventoryItems } : {}),
        });
    };

    const hpBarRef = React.useRef<HTMLDivElement>(null);
    React.useEffect(() => {
        // `null` sans jauge : la barre n'est pas redimensionnée plutôt que de
        // recevoir une largeur calculée sur `NaN`.
        const part = editor.character ? fractionDeVie(editor.character) : null;
        if (hpBarRef.current && part !== null) {
            hpBarRef.current.style.width = `${Math.max(0, Math.min(100, part * 100))}%`;
        }
    }, [editor.character, editor.character?.hp, editor.character?.maxHp]);

    if (!editor.character || !editor.template) return null;
    const { 
        character, template,
        description, gmNotes, playerNotes, inventory,
        setDescription, setGmNotes, setPlayerNotes, setInventory,
        portraitUrl, tokenUrl,
        getValue, updateLocal, handleSave, saved,
        mediaBrowserTarget, setMediaBrowserTarget, handleMediaSelect, handleRemoveDocument, openDocument, mediaList,
        showAIPrompt, setShowAIPrompt, isGeneratingAIImage, handleGeneratePortrait,
        updateCharacterHP, updateCharacterMaxHP, updateCharacterHubOptions,
        addInventoryItem, removeInventoryItem
    } = editor;

    /** Le plafond lu sur un autre champ (`maxSur`) : la Stase de Nephilim au Ka dominant. */
    const plafondDe = (field: SheetField) => template
        ? plafondDuChamp(field, template.sections.flatMap(s => s.fields), id => getValue(id, ''), f => evaluateFormula(f))
        : undefined;

    // Separate gauge fields from other fields for layout
    const projectionVoyageur = estUneFicheDeVoyageur(template) ? lireFicheDeVoyageur(template, character.sheetData).valeurs : {};
    const modificationsVoyageur = Object.fromEntries(Object.entries(editor.localData)
        .filter(([cle, valeur]) => !CALCULS_DU_VOYAGEUR[cle] && valeur !== projectionVoyageur[cle]));
    const gaugeFields = (section: typeof template.sections[0]) => section.fields.filter(f => f.type === 'gauge');
    const otherFields = (section: typeof template.sections[0]) => section.fields.filter(f => f.type !== 'gauge');

    // Le test n'existe que si le pilote décrit ses jets (et qu'un voyageur a été repris).
    const voyageurRepris = estUneFicheDeVoyageur(template) && character.sheetData?.[CLE_REPRISE] === 1;
    const jetDisponible = !!piloteDeLaFiche?.jet && (!estUneFicheDeVoyageur(template) || voyageurRepris);
    const testDisponible = jetDisponible || voyageurRepris;
    const onglets = [
        { id: 'formulaire' as const, libelle: 'Formulaire', icone: <PenTool size={13} /> },
        ...(testDisponible ? [{ id: 'test' as const, libelle: 'Lancer un test', icone: <Dices size={13} /> }] : []),
        ...(correspondance ? [{ id: 'fiche' as const, libelle: 'Fiche du jeu', icone: <FileText size={13} /> }] : []),
    ];
    // Un onglet qui disparaît (autre personnage, autre pilote) rend la main au formulaire.
    const ongletVu: OngletDuMeneur = onglets.some(o => o.id === onglet) ? onglet : 'formulaire';


    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            {/* Media Browser */}
            <MediaBrowser
                isOpen={mediaBrowserTarget !== null}
                onClose={() => setMediaBrowserTarget(null)}
                onSelect={handleMediaSelect}
                allowedTypes={mediaBrowserTarget === 'document' ? ['document'] : ['image']}
                title={
                    mediaBrowserTarget === 'portrait' ? 'Choisir un portrait' : 
                    mediaBrowserTarget === 'token' ? 'Choisir un token' : 
                    'Lier un document'
                }
            />

            {/* Save Bar */}
            <div className="flex items-center justify-between px-8 py-3 border-b border-app-border bg-app-bg/60 backdrop-blur-sm flex-shrink-0">
                <div className="flex items-center gap-3">
                    <span className="text-2xl">{template.emoji}</span>
                    <div>
                        <p className="text-xs font-black uppercase tracking-widest text-app-text/40">{template.name}</p>
                        <p className="text-ui-10 text-app-text/20">Fiche de {character.name}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleSave}
                        className={`flex items-center gap-2 px-5 py-2 rounded-xl font-black text-xs tracking-widest transition-all ${
                            saved
                                ? 'bg-etat-succes text-app-bg shadow-lg shadow-etat-succes/20'
                                : 'bg-accent hover:opacity-90 text-app-on-accent shadow-lg shadow-accent/20 hover:scale-105 active:scale-95'
                        }`}
                    >
                        <Save size={14} />
                        {saved ? 'Sauvegardé ✓' : 'Sauvegarder'}
                    </button>
                </div>
            </div>

            {/*
                Les onglets n'apparaissent que s'il y a plus que le formulaire :
                « Fiche du jeu » seulement si le jeu a une fiche HTML branchable
                — proposer un écran vide serait pire que ne rien proposer.
            */}
            {onglets.length > 1 && (
                <OngletsDeLaFiche
                    onglets={onglets}
                    actif={ongletVu}
                    onChoisir={choisirLOnglet}
                    idDuPanneau="fiche-meneur"
                    className="px-8 bg-app-bg/40 flex-shrink-0"
                />
            )}

            {/*
                **Le test, dans son onglet** — monté avec la fiche et seulement
                masqué : un réglage ou un résultat survit au passage par le
                formulaire. Il lit les saisies non sauvegardées, comme avant.
            */}
            {testDisponible && (
                <div
                    id="fiche-meneur-test"
                    role="tabpanel"
                    aria-labelledby="fiche-meneur-onglet-test"
                    className={`flex-1 overflow-y-auto custom-scrollbar ${ongletVu === 'test' ? '' : 'hidden'}`}
                >
                    <div className="max-w-[60rem] mx-auto p-8 space-y-6">
                        <div className="flex items-center gap-4 p-4 rounded-xl border border-app-border bg-app-surface/40">
                            <div className="w-14 h-14 rounded-lg overflow-hidden bg-app-bg border border-app-border flex items-center justify-center text-app-text/20 shrink-0">
                                {portraitUrl
                                    ? <img src={portraitUrl} alt={character.name} className="w-full h-full object-cover object-top" />
                                    : <FolderOpen size={20} />}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Personnage</p>
                                <h2 className="text-lg font-black text-app-text truncate">{character.name}</h2>
                            </div>
                            {/*
                              **Crimes n'a pas de points de vie** (C6, 2026-10-23) : sa santé est le
                              Physique actuel, la valeur moins les marques — c'est lui qui s'affiche.
                            */}
                            {piloteDeLaFiche?.jet?.garde?.atteintes ? (() => {
                                const actuel = physiqueActuel(piloteDeLaFiche.jet.garde.atteintes, character.sheetData ?? {});
                                return actuel === undefined ? null : (
                                    <div className="px-4 py-2 rounded-lg border border-app-border bg-app-bg/60 flex items-baseline gap-2" data-physique-actuel
                                        title={etatDuPhysique(actuel) ?? 'Le Physique actuel : sa valeur moins la fatigue, l’épuisement et les blessures'}>
                                        <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Physique actuel</span>
                                        <span className={`font-mono font-black ${actuel <= 0 ? 'text-etat-danger' : 'text-etat-succes'}`}>{actuel}</span>
                                    </div>
                                );
                            })() : (piloteDeLaFiche?.combat?.defaultHealthType ?? 'hp') === 'hp' && (
                                <div className="px-4 py-2 rounded-lg border border-app-border bg-app-bg/60 flex items-baseline gap-2">
                                    <span className="text-ui-9 font-black uppercase tracking-widest text-app-text/40">Points de vie</span>
                                    <span className="font-mono font-black text-etat-succes">{character.hp} / {character.maxHp}</span>
                                </div>
                            )}
                        </div>
                        {/*
                            Lancer depuis la fiche, avec les valeurs qui font le
                            seuil. Chez Dune il vaut une compétence plus un
                            principe : personne ne pouvait faire ce calcul à la
                            place du joueur, et il fallait tout reporter à la
                            main dans Dice OS.
                        */}
                        {jetDisponible && <PanneauDeJet
                            descripteur={piloteDeLaFiche!.jet!}
                            dice={piloteDeLaFiche!.dice}
                            template={template}
                            personnageId={character.id}
                            // « Demander à (personnage) » et ses demandes en cours (T7, 11/11).
                            nomDuPersonnage={character.name}
                            valeurs={{...character.sheetData, ...editor.localData}}
                            campaignId={activeCampaignId ?? undefined}
                            ressourcesDeTable={ressourcesDeLaTable(piloteDeLaFiche!, campaigns.find(c => c.id === activeCampaignId))}
                            objetsPortes={objetsDuPersonnage}
                            // Le Vécu, l'Espoir, la Singularité dépensés au jet se décomptent sur la fiche.
                            ecrireSurLaFiche={maj => {
                                if (editor.character && editor.selectedPlayer) {
                                    // Le journal dit « (jet) » pour ce que le jet écrit (H1, 2026-10-22).
                                    const { character, selectedPlayer } = editor;
                                    // TRV-A6 (27/11/2026) : une PSI dépensée au jet réaligne son MD, comme les autres écrivains (TRV-A3).
                                    avecOrigine('jet', () => updateCharacter(selectedPlayer.id, character.id, {
                                        sheetData: ficheDeTravellerAlignee(piloteDeLaFiche, { ...character.sheetData, ...maj }),
                                    }));
                                }
                            }}
                        />}

                        {/*
                            **Blade Runner : blessures critiques et secours** (B3–B7, 2026-10-24) —
                            sauvegarde contre la mort, stabilisation, soins, premiers secours.
                        */}
                        {piloteDeLaFiche?.torg && <AtoutsTorgDeLaFiche personnageId={character.id} saisiesEnAttente={editor.aDesChangements} />}
                        {piloteDeLaFiche?.jet?.bladeRunner && editor.selectedPlayer && (
                            <CarteDuJeu id="blessures-blade-runner" titre="Blessures critiques et secours">
                                <SuiviBladeRunner key={`br-${character.id}`} regle={piloteDeLaFiche.jet.bladeRunner} forcer={piloteDeLaFiche.jet.forcer}
                                    tirage={piloteDeLaFiche.combat?.horsJeu} valeurs={{ ...character.sheetData, ...editor.localData }}
                                    nom={character.name} personnageId={character.id}
                                    ecrire={maj => {
                                        if (editor.aDesChangements) { gmToast('Sauvegardez les saisies de la fiche avant de traiter une blessure.', 'warning'); return; }
                                        updateCharacter(editor.selectedPlayer!.id, character.id, { sheetData: { ...character.sheetData, ...maj } });
                                    }} />
                            </CarteDuJeu>
                        )}

                        {piloteDeLaFiche?.jet?.coc?.suivi && <CarteDuJeu id="suivi-coc" titre="Santé et conséquences COC"><SanteCoc cible={{ type: 'pc', id: character.id }} desactive={editor.aDesChangements} /></CarteDuJeu>}
                        {piloteDeLaFiche?.jet?.shadowrun?.suivi && editor.selectedPlayer && (() => {
                            const sr = piloteDeLaFiche.jet.shadowrun;
                            const props = { regle: sr, valeurs: { ...character.sheetData, ...editor.localData }, sections: template.sections,
                                disabled: editor.aDesChangements,
                                appliquer: (maj: Record<string, unknown>) => {
                                    if (editor.aDesChangements) return;
                                    avecOrigine('jet', () => updateCharacter(editor.selectedPlayer!.id, character.id, { sheetData: { ...character.sheetData, ...maj } }));
                                }, consigner: (ligne: string) => consignerLeJet({ titre: `${character.name} — Shadowrun`, totalDisplay: ligne }) };
                            return <>
                                <CarteDuJeu id="suivi-shadowrun" titre="Blessures, drain et cohérence"><SanteEtCoherenceShadowrun key={`sr-${character.id}`} {...props} /></CarteDuJeu>
                                {sr.matrice && <CarteDuJeu id="matrice-shadowrun" titre="Matrice et surveillance"><MatriceShadowrun key={`matrice-${character.id}`} {...props} /></CarteDuJeu>}
                                {activeCampaignId && sr.table && <CarteDuJeu id="planification-shadowrun" titre="Planification, flashback et menace"><PlanificationShadowrun key={`plan-${character.id}`} {...props} campaignId={activeCampaignId} personnageId={character.id} /></CarteDuJeu>}
                                {activeCampaignId && sr.rigging && <CarteDuJeu id="rigging-shadowrun" titre="Rigging et véhicules"><RiggingShadowrun key={`rigging-${character.id}`} {...props} campaignId={activeCampaignId} personnageId={character.id} /></CarteDuJeu>}
                            </>;
                        })()}

                        {/*
                            **RuneQuest : attributs calculés, magie et progression** (RQ-A5, RQ-A6,
                            2026-11-03, écrans de Stitch validés par David) — à côté du test, comme
                            les mécaniques du Voyageur ; une saisie non sauvegardée se sauvegarde d'abord.
                        */}
                        {piloteDeLaFiche?.jet?.runequest && editor.selectedPlayer && (() => {
                            const rq = piloteDeLaFiche.jet.runequest;
                            const donnees = { ...character.sheetData, ...editor.localData };
                            const appliquer = (maj: Record<string, unknown>) => {
                                if (editor.aDesChangements) { gmToast('Sauvegardez les saisies de la fiche avant ce geste.', 'warning'); return; }
                                avecOrigine('jet', () => updateCharacter(editor.selectedPlayer!.id, character.id, { sheetData: { ...character.sheetData, ...maj } }));
                            };
                            const consigner = (ligne: string) => consignerLeJet({ titre: `${character.name} — RuneQuest`, totalDisplay: ligne });
                            return <>
                                {rq.derives && (
                                    <CarteDuJeu id="attributs-runequest" titre="Attributs calculés">
                                        <AttributsCalculesRuneQuest key={`attributs-${character.id}`} regle={rq.derives} valeurs={donnees} appliquer={appliquer} consigner={consigner} />
                                    </CarteDuJeu>
                                )}
                                {(rq.magie || rq.progression) && (
                                    <CarteDuJeu id="magie-progression-runequest" titre="Magie et progression">
                                        <MagieEtProgressionRuneQuest key={`magie-${character.id}`} regle={rq} sections={template.sections} valeurs={donnees}
                                            appliquer={appliquer} consigner={consigner} />
                                    </CarteDuJeu>
                                )}
                                {/* La saison (§ 320, 05/12/2026, dessin A choisi par David) : activité, coches, fin de saison. */}
                                {rq.progression && (
                                    <CarteDuJeu id="saison-runequest" titre="La saison">
                                        <SaisonRuneQuest key={`saison-${character.id}`} regle={rq} sections={template.sections} valeurs={donnees}
                                            appliquer={appliquer} consigner={consigner} />
                                    </CarteDuJeu>
                                )}
                            </>;
                        })()}

                        {/*
                            **Degenesis : les maxima** (DEG-A3, 2026-11-04) — la branche de l'Égo et de la
                            Sporulation, l'Égo maximal calculé et expliqué ; une saisie non sauvegardée
                            se sauvegarde d'abord, comme pour RuneQuest.
                        */}
                        {piloteDeLaFiche?.jet?.degenesis?.maxima && editor.selectedPlayer && (
                            <CarteDuJeu id="maxima-degenesis" titre="Maxima">
                                <MaximaDegenesis key={`maxima-${character.id}`} regle={piloteDeLaFiche.jet.degenesis.maxima}
                                    valeurs={{ ...character.sheetData, ...editor.localData }}
                                    jauges={piloteDeLaFiche.combat?.statsToTrack ?? []}
                                    appliquer={maj => {
                                        if (editor.aDesChangements) { gmToast('Sauvegardez les saisies de la fiche avant ce geste.', 'warning'); return; }
                                        avecOrigine('jet', () => updateCharacter(editor.selectedPlayer!.id, character.id, { sheetData: { ...character.sheetData, ...maj } }));
                                    }}
                                    consigner={ligne => consignerLeJet({ titre: `${character.name} — Degenesis`, totalDisplay: ligne })} />
                            </CarteDuJeu>
                        )}
                        {/*
                            **Degenesis : Sporulation et Brûlure** (DEG-A5, 2026-11-04, Stitch validé par
                            David) — test du Germe, exposition, EX, Brûlure et stimulation en cours.
                        */}
                        {piloteDeLaFiche?.jet?.degenesis?.contamination && editor.selectedPlayer && (
                            <CarteDuJeu id="sporulation-degenesis" titre="Sporulation et Brûlure">
                                <SporulationEtBrulureDegenesis key={`sporulation-${character.id}`} regle={piloteDeLaFiche.jet.degenesis.contamination}
                                    maxima={piloteDeLaFiche.jet.degenesis.maxima} champTraumatismes={piloteDeLaFiche.jet.degenesis.traumatismes}
                                    valeurs={{ ...character.sheetData, ...editor.localData }}
                                    jauges={piloteDeLaFiche.combat?.statsToTrack ?? []}
                                    libelleDuChamp={c => template.sections.flatMap(sec => sec.fields).find(f => f.id === c)?.label ?? c}
                                    appliquer={maj => {
                                        if (editor.aDesChangements) { gmToast('Sauvegardez les saisies de la fiche avant ce geste.', 'warning'); return; }
                                        avecOrigine('jet', () => updateCharacter(editor.selectedPlayer!.id, character.id, { sheetData: { ...character.sheetData, ...maj } }));
                                    }}
                                    consigner={ligne => consignerLeJet({ titre: `${character.name} — Degenesis`, totalDisplay: ligne })} />
                            </CarteDuJeu>
                        )}

                        {/*
                            **Les mécaniques du Voyageur, avec le test** — David, le
                            2026-10-22 : fatigue, blessures, stress, chance,
                            astrologie, ouvrages, repos quittent le formulaire. La
                            reprise y reste : c'est elle qui ouvre cet onglet.
                        */}
                        {voyageurRepris && editor.selectedPlayer && <>
                            <CarteDuJeu id="fatigue-voyageur" titre="Fatigue et état général">
                                <PanneauFatigueVoyageur key={`fatigue-${character.id}`} donnees={{...character.sheetData, ...editor.localData}}
                                    avantOperation={() => {
                                        if (!editor.aDesChangements) return true;
                                        gmToast('Sauvegardez les saisies de la fiche avant d’appliquer un mouvement de fatigue.', 'warning');
                                        return false;
                                    }}
                                    appliquer={maj => updateCharacter(editor.selectedPlayer!.id, character.id, {
                                        sheetData: {...character.sheetData, ...maj},
                                    })} />
                            </CarteDuJeu>
                            <CarteDuJeu id="sante-voyageur" titre="Encaissement et blessures">
                                <PanneauSanteVoyageur key={`sante-${character.id}`} donnees={{...character.sheetData, ...editor.localData}}
                                    avantOperation={() => {
                                        if (!editor.aDesChangements) return true;
                                        gmToast('Sauvegardez la fiche avant une opération de santé.', 'warning');return false;
                                    }}
                                    appliquer={maj => updateCharacter(editor.selectedPlayer!.id,character.id,{sheetData:{...character.sheetData,...maj}})} />
                            </CarteDuJeu>
                            <CarteDuJeu id="progression-voyageur" titre="Stress, expérience et Archétype">
                                <PanneauProgressionVoyageur key={`progression-${character.id}`} fiche={template} donnees={{...character.sheetData,...editor.localData}}
                                    avantOperation={() => {if (!editor.aDesChangements) return true;gmToast('Sauvegardez la fiche avant la progression.','warning');return false;}}
                                    appliquer={maj => updateCharacter(editor.selectedPlayer!.id,character.id,{sheetData:maj})} />
                            </CarteDuJeu>
                            <CarteDuJeu id="recours-voyageur" titre="Chance, destinée et moral">
                                <PanneauRecoursVoyageur key={`recours-${character.id}`} campagneId={character.campaignId} donnees={{...character.sheetData,...editor.localData}}
                                    avantOperation={() => {if (!editor.aDesChangements) return true;gmToast('Sauvegardez la fiche avant un recours.','warning');return false;}}
                                    appliquer={maj => updateCharacter(editor.selectedPlayer!.id,character.id,{sheetData:maj})} />
                            </CarteDuJeu>
                            <CarteDuJeu id="astrologie-voyageur" titre="Astrologie et heures draconiques">
                                <PanneauAstrologieVoyageur key={`astrologie-${character.id}`} campagneId={character.campaignId} personnageId={character.id} donnees={{...character.sheetData,...editor.localData}}
                                    appliquer={maj => updateCharacter(editor.selectedPlayer!.id,character.id,{sheetData:maj})}
                                    avantOperation={() => {if (!editor.aDesChangements) return true;gmToast('Sauvegardez la fiche avant une observation.','warning');return false;}} />
                            </CarteDuJeu>
                            <CarteDuJeu id="taches-voyageur" titre="Ouvrages et points de tâche">
                                <PanneauTachesVoyageur key={`taches-${character.id}`} nom={character.name} donnees={{...character.sheetData,...editor.localData}}
                                    avantOperation={() => {if (!editor.aDesChangements) return true;gmToast('Sauvegardez la fiche avant de traiter un ouvrage.','warning');return false;}}
                                    appliquer={maj => updateCharacter(editor.selectedPlayer!.id,character.id,{sheetData:maj})} />
                            </CarteDuJeu>
                            <CarteDuJeu id="repos-voyageur" titre="Repos et Château Dormant">
                                <PanneauReposVoyageur key={`repos-${character.id}`} donnees={{...character.sheetData,...editor.localData}}
                                    avantOperation={() => {if (!editor.aDesChangements) return true;gmToast('Sauvegardez la fiche avant de traiter un repos.','warning');return false;}}
                                    appliquer={maj => updateCharacter(editor.selectedPlayer!.id,character.id,{sheetData:maj})} />
                            </CarteDuJeu>
                            <CarteDuJeu id="haut-reve-voyageur" titre="Haut-Rêve, queues et souffles">
                                <PanneauHautReveVoyageur key={`haut-reve-${character.id}`} donnees={{...character.sheetData,...editor.localData}}
                                    avantOperation={() => {if (!editor.aDesChangements) return true;gmToast('Sauvegardez la fiche avant une épreuve du Haut-Rêve.','warning');return false;}}
                                    appliquer={maj => updateCharacter(editor.selectedPlayer!.id,character.id,{sheetData:maj})} />
                            </CarteDuJeu>
                        </>}
                    </div>
                </div>
            )}

            {/*
                Montée à la première bascule, puis **gardée montée et masquée**.
                L'iframe charge sept mégaoctets de fonds de page : la démonter à
                chaque aller-retour les rechargerait, et rouvrirait le pont pour
                rien. Mais on ne la monte pas d'avance non plus — la plupart des
                personnages ne seront jamais regardés par cet écran-là.
            */}
            {ficheDejaOuverte && (
                <div
                    id="fiche-meneur-fiche"
                    role="tabpanel"
                    aria-labelledby="fiche-meneur-onglet-fiche"
                    className={`flex-1 overflow-hidden p-4 ${ongletVu === 'fiche' ? '' : 'hidden'}`}
                >
                    <FicheHote
                        personnage={{
                            id: character.id,
                            name: character.name,
                            ficheId: character.ficheId,
                            donneesModifieesLe: character.donneesModifieesLe,
                            sheetData: character.sheetData ?? {},
                            narratif: {
                                description: character.description ?? '',
                                gmNotes: character.gmNotes ?? '',
                                playerNotes: character.playerNotes ?? '',
                                inventory: character.inventory ?? '',
                            },
                            inventoryItems: character.inventoryItems,
                        }}
                        table={correspondance}
                        onFicheLiee={lierLaFiche}
                        onRapprochement={appliquerLeRapprochement}
                    />
                </div>
            )}

            {/* Main Content — masqué, pas démonté : la saisie en cours survit au changement d'onglet. */}
            <div
                id="fiche-meneur-formulaire"
                role="tabpanel"
                aria-labelledby="fiche-meneur-onglet-formulaire"
                className={`flex-1 overflow-y-auto custom-scrollbar ${ongletVu === 'formulaire' ? '' : 'hidden'}`}
            >
                <div className="max-w-5xl mx-auto p-8 grid grid-cols-12 gap-8">

                    {/* Left Col: Visuals */}
                    <div className="col-span-3 space-y-5">

                        {/* Portrait */}
                        <div>
                            <p className="text-ui-9 font-black uppercase tracking-widest text-app-text/40 mb-2">Portrait</p>
                            <div
                                className="aspect-[3/4] rounded-2xl overflow-hidden bg-app-bg border border-app-border shadow-2xl relative group cursor-pointer"
                            >
                                {portraitUrl ? (
                                    <img src={portraitUrl} alt={character.name} className="w-full h-full object-cover object-top" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-app-text/20" onClick={() => setMediaBrowserTarget('portrait')}>
                                        <FolderOpen size={32} />
                                    </div>
                                )}
                                {/* Hover overlay */}
                                <div className="absolute inset-0 bg-app-bg/70 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-4">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setMediaBrowserTarget('portrait'); }}
                                        className="w-10 h-10 rounded-full bg-app-text/10 hover:bg-app-text/20 flex items-center justify-center transition-all border border-app-text/10"
                                        title="Changer via Galerie"
                                    >
                                        <FolderOpen size={18} className="text-app-text" />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setShowAIPrompt(true); }}
                                        className="w-12 h-12 rounded-full bg-accent text-app-on-accent flex items-center justify-center transition-all shadow-glow-accent hover:scale-110"
                                        title="Générer par IA"
                                    >
                                        <Sparkles size={20} />
                                    </button>
                                    {character.portraitUrl && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const projectedPJ = {
                                                    id: character.id,
                                                    name: character.name,
                                                    subtitle: character.classRace,
                                                    portraitUrl: character.portraitUrl,
                                                    avatar: character.tokenUrl || character.portraitUrl,
                                                    stats: {
                                                        // Pas de statistique de santé projetée
                                                        // pour un jeu qui n'en compte pas.
                                                        ...(fractionDeVie(character) !== null
                                                            ? { 'Santé': fractionDeVie(character)! * 100 }
                                                            : {}),
                                                    }
                                                };
                                                useImageStore.getState().projectEntity(projectedPJ);
                                                gmToast(`${character.name} projeté sur le Hub !`);
                                            }}
                                            className="w-10 h-10 rounded-full bg-app-text/10 hover:bg-app-text/20 flex items-center justify-center transition-all border border-app-text/10"
                                            title="Projeter sur le Hub"
                                        >
                                            <Eye size={18} className="text-app-text" />
                                        </button>
                                    )}
                                </div>

                                {isGeneratingAIImage && (
                                    <div className="absolute inset-0 bg-app-bg/60 backdrop-blur-sm flex flex-col items-center justify-center z-30">
                                        <Sparkles size={32} className="text-accent animate-spin mb-2" />
                                        <span className="text-ui-9 font-black uppercase tracking-widest text-accent animate-pulse">Vision en cours...</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Token */}
                        <div>
                            <p className="text-ui-9 font-black uppercase tracking-widest text-app-text/40 mb-2 flex items-center gap-1.5">
                                <Layers size={10} /> Token (Map / Combat)
                            </p>
                            <div
                                className="w-full aspect-square rounded-2xl overflow-hidden bg-app-bg border-2 border-dashed border-app-border hover:border-accent/50 relative group cursor-pointer transition-all flex items-center justify-center"
                                onClick={() => setMediaBrowserTarget('token')}
                            >
                                {tokenUrl ? (
                                    <img src={tokenUrl} alt="Token" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-app-text/20 group-hover:text-accent/60 transition-colors">
                                        <Layers size={28} />
                                        <span className="text-ui-9 font-bold uppercase tracking-widest">Pas de token</span>
                                    </div>
                                )}
                                {tokenUrl && (
                                    <div className="absolute inset-0 bg-app-bg/70 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-2">
                                        <FolderOpen size={20} className="text-accent" />
                                        <span className="text-ui-9 font-black uppercase tracking-widest text-accent">Changer</span>
                                    </div>
                                )}
                            </div>
                            <p className="text-ui-9 text-app-text/20 mt-1.5 text-center">Utilisé dans Map-OS et Combat-OS</p>
                        </div>

                        {/* Identity */}
                        <div className="space-y-1 text-center">
                            <h2 className="text-lg font-black text-app-text">{character.name}</h2>
                            {character.classRace && (
                                <p className="text-xs text-app-text/40 italic">{character.classRace}</p>
                            )}
                        </div>

                        {/*
                          **Ce bloc ne concerne qu'un modèle de santé sur cinq.**

                          Il s'appelait « Vigueur (PV) » et s'affichait pour tous
                          les jeux, y compris ceux qui ne comptent pas la santé
                          en points — David, sur une fiche d'Alien : « il y a
                          toujours ce reliquat de Vigueur PV qui n'a rien à faire
                          là ». Chez Dune, dont la défaite est une tâche étendue,
                          il proposait d'éditer des points de vie qui n'existent
                          pas.

                          Le libellé venait de D&D ; le jeu, lui, nomme sa santé
                          dans sa propre fiche. On affiche donc un intitulé
                          neutre, et seulement quand le modèle du pilote compte
                          réellement des points.
                        */}
                        {/* Crimes : pas de points de vie à éditer, la santé est le Physique actuel (C6). */}
                        {(piloteDeLaFiche?.combat?.defaultHealthType ?? 'hp') === 'hp' && !piloteDeLaFiche?.jet?.garde?.atteintes && (
                        <div className="p-4 bg-app-bg/60 border border-accent/20 rounded-xl space-y-3 shadow-lg shadow-etat-danger/5">
                            <div className="flex items-center justify-between">
                                <span className="text-ui-9 font-black uppercase tracking-[0.15em] text-accent">Points de vie</span>
                                <Heart size={12} className="text-etat-danger animate-pulse" />
                            </div>
                                                <div className="flex items-center justify-center gap-2 mt-1">
                                <div className="bg-app-bg/40 border border-app-text/5 w-14 h-10 rounded-lg flex items-center justify-center shadow-inner group-hover:border-accent/20 transition-all">
                                    <input 
                                        type="number" 
                                        value={character.hp}
                                        onChange={(e) => updateCharacterHP(parseInt(e.target.value) || 0)}
                                        className="w-full bg-transparent text-center text-app-text font-black text-sm focus:outline-none"
                                        title="Points de Vie actuels"
                                    />
                                </div>
                                <span className="text-app-text/20 font-bold text-xs">/</span>
                                {/*
                                  **Le maximum ne se saisit plus quand la fiche
                                  le porte** (2026-08-17, relevé par David sur
                                  Cthulhu Hack : « 10 / 10 » ici, « Points de
                                  vie 12 » dans les Ressources).

                                  Dès que le pilote déclare OÙ lire la santé,
                                  c'est la fiche qui fait foi — `handleSave`
                                  recalcule le plafond à chaque enregistrement.
                                  Laisser la case éditable offrait donc un
                                  second endroit où taper le même nombre, dont
                                  la valeur était **écrasée à la sauvegarde
                                  suivante sans un mot**. *Deux endroits pour un
                                  seul nombre, c'est un endroit de trop, et
                                  c'est toujours l'autre qui gagne.*

                                  Les points COURANTS restent éditables : eux ne
                                  se déduisent de rien.
                                */}
                                <div
                                    className={`w-14 h-10 rounded-lg flex items-center justify-center shadow-inner transition-all ${
                                        santeSuitLaFiche
                                            ? 'bg-transparent border border-dashed border-app-text/10'
                                            : 'bg-app-bg/20 border border-app-text/5 group-hover:border-accent/10'
                                    }`}
                                    title={santeSuitLaFiche
                                        ? `Maximum lu sur la fiche (${piloteDeLaFiche?.combat?.santeDeDepart}) — il suit à l’enregistrement`
                                        : 'Points de Vie Max'}
                                >
                                    {santeSuitLaFiche ? (
                                        <span className="w-full text-center text-app-text/40 font-black text-sm">
                                            {character.maxHp}
                                        </span>
                                    ) : (
                                        <input
                                            type="number"
                                            value={character.maxHp}
                                            onChange={(e) => updateCharacterMaxHP(parseInt(e.target.value) || 0)}
                                            className="w-full bg-transparent text-center text-app-text/40 font-black text-sm focus:outline-none"
                                            title="Points de Vie Max"
                                        />
                                    )}
                                </div>
                            </div>
                            
                            <div className="w-full bg-app-bg h-1.5 rounded-full overflow-hidden border border-app-border/40 ring-1 ring-app-text/5 p-[1px]">
                                <div
                                    ref={hpBarRef}
                                    className={`h-full rounded-full transition-all duration-500 ${(() => {
                                        const f = fractionDeVie(character);
                                        if (f === null) return 'bg-app-border';
                                        return f > 0.6 ? 'bg-gradient-to-r from-etat-succes to-etat-succes'
                                            : f > 0.3 ? 'bg-gradient-to-r from-etat-alerte to-etat-alerte'
                                            : 'bg-gradient-to-r from-etat-danger to-etat-danger';
                                    })()}`}
                                />
                            </div>
                        </div>
                        )}
                    </div>

                    {/* Right Col: Sheet Sections */}
                    <div className="col-span-9 space-y-6">
                        {!estUneFicheDeVoyageur(template) && editor.selectedPlayer && piloteDeLaFiche && (
                            <PanneauRepriseDeFiche key={character.id} personnage={character}
                                joueurId={editor.selectedPlayer.id} pilote={piloteDeLaFiche}
                                gabarit={useSessionOSStore.getState().customSheetTemplates.find(t => t.id === piloteDeLaFiche.templateId) ?? template}
                                brouillon={editor.aDesChangements}
                                appliquer={changements => avecOrigine('meneur', () =>
                                    updateCharacter(editor.selectedPlayer!.id, character.id, changements))} />
                        )}
                        {estUneFicheDeVoyageur(template) && editor.character && editor.selectedPlayer && (
                            <PanneauRepriseVoyageur key={editor.character.id} fiche={template}
                                donnees={editor.character.sheetData ?? {}}
                                vieCombat={editor.character.hp} maxVieCombat={editor.character.maxHp}
                                brouillon={modificationsVoyageur}
                                appliquer={donnees => updateCharacter(editor.selectedPlayer!.id, editor.character!.id, {
                                    sheetData: donnees, description: editor.description, gmNotes: editor.gmNotes,
                                    playerNotes: editor.playerNotes, inventory: editor.inventory,
                                })} />
                        )}
                        {/* Le jeu du personnage, quand ce n'est pas celui de sa campagne (2026-10-13). */}
                        {editor.character && editor.selectedPlayer && (
                            <EcartDeJeuDuPersonnage playerId={editor.selectedPlayer.id} personnage={editor.character as PlayerCharacter} />
                        )}
                        {template.sections.map(section => {
                            const gauges = gaugeFields(section);
                            const others = otherFields(section);
                            const avecLeCatalogue = section.id === sectionDuCatalogue;
                            return (
                                <div key={section.id} className="space-y-3">
                                    <h3 className={`text-ui-10 font-black uppercase tracking-[0.2em] text-accent border-b border-accent/20 pb-2 ${avecLeCatalogue ? 'flex items-center justify-between gap-3' : ''}`}>
                                        {section.label}
                                        {/* Réservée au meneur (Maléfices, 09/12) : la tablette du joueur ne la montre pas. */}
                                        {section.reserveeAuMJ && (
                                            <span title="Section réservée au meneur : la tablette du joueur ne l'affiche pas"
                                                className="ml-2 normal-case tracking-normal font-semibold text-app-text/60">🔒 MJ seul</span>
                                        )}
                                        {avecLeCatalogue && (
                                            <button type="button" onClick={() => setPrendreDansLeCatalogue(true)}
                                                className="flex items-center gap-1.5 rounded-lg border border-app-border px-3 py-1.5 text-ui-12 font-semibold normal-case tracking-normal text-app-text hover:border-accent/50 hover:text-accent">
                                                <Package size={14} /> Prendre dans le catalogue
                                            </button>
                                        )}
                                    </h3>

                                    {/* Gauges: 2-column grid */}
                                    {gauges.length > 0 && (
                                        <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                                            {gauges.map(field => (
                                                <FieldGauge
                                                    key={field.id}
                                                    field={field}
                                                    value={Number(getValue(field.id, field.defaultValue))}
                                                    onChange={val => updateLocal(field.id, val)}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {/* Other fields */}
                                    {others.length > 0 && (
                                        <div className="space-y-2">
                                            {others.map(field => {
                                                const val = getValue(field.id, field.defaultValue);
                                                if (field.type === 'number') return (
                                                    <FieldNumber key={field.id} field={field} value={Number(val)} onChange={v => updateLocal(field.id, v)} plafond={plafondDe(field)} />
                                                );
                                                // Un nom relié à une liste du jeu : les Vécus de Nephilim (2026-10-17).
                                                if (field.type === 'text' && field.referentiel) return (
                                                    <ChampDuReferentiel key={field.id} field={field} value={String(val)} onChange={v => updateLocal(field.id, v)} pilote={piloteDeLaFiche} valeurs={editor.localData} champsDeLaFiche={template.sections.flatMap(s => s.fields)}
                                                        remplir={posees => Object.entries(posees).forEach(([id, x]) => updateLocal(id, x))} />
                                                );
                                                if (field.type === 'text') return (
                                                    <FieldText key={field.id} field={field} value={String(val)} onChange={v => updateLocal(field.id, v)} />
                                                );
                                                if (field.type === 'checkbox') return (
                                                    <FieldCheckbox key={field.id} field={field} value={Boolean(val)} onChange={v => updateLocal(field.id, v)} />
                                                );
                                                if (field.type === 'select') return (
                                                    <FieldSelect key={field.id} field={field} value={String(val)} onChange={v => updateLocal(field.id, v)} />
                                                );
                                                if (field.type === 'textarea') return (
                                                    <FieldTextarea key={field.id} field={field} value={String(val)} onChange={v => updateLocal(field.id, v)} />
                                                );
                                                if (field.type === 'rating') return (
                                                    <FieldRating key={field.id} field={field} value={Number(val)} onChange={v => updateLocal(field.id, v)} />
                                                );
                                                if (field.type === 'formula' && estUneFicheDeVoyageur(template) && calculDeVoyageurHorsTable(field.id, editor.localData)) return (
                                                    <FieldNumber key={field.id} field={field} value={Number(val)} onChange={v => updateLocal(field.id, v)} />
                                                );
                                                if (field.type === 'formula') return (
                                                    <FieldFormula key={field.id} field={field} value={evaluateFormula(field.formula || '')} />
                                                );
                                                return null;
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {prendreDansLeCatalogue && piloteDeLaFiche && (
                        <PrendreDansLeCatalogue driver={piloteDeLaFiche} fiche={{ ...character.sheetData, ...editor.localData }}
                            onEcrire={modifies => Object.entries(modifies).forEach(([id, v]) => updateLocal(id, v))}
                            sac={character.inventoryItems ?? []}
                            onRanger={item => { addInventoryItem(item); gmToast(`« ${item.name} » rangé dans le Sac à dos`); }}
                            onFermer={() => setPrendreDansLeCatalogue(false)} />
                    )}

                    {/* === UNIVERSAL SECTIONS (always visible) === */}

                    {/* Description */}
                    <div className="col-span-9 border-t border-app-border pt-6 space-y-3">
                        <h3 className="text-ui-10 font-black uppercase tracking-[0.2em] text-accent border-b border-accent/20 pb-2 flex items-center gap-2">
                            <BookOpen size={12} /> Description
                        </h3>
                        <textarea
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            rows={4}
                            placeholder="Description du personnage — visible par les joueurs…"
                            className="w-full bg-app-bg/40 border border-app-border rounded-xl p-4 text-sm text-app-text placeholder-app-text/20 resize-none focus:outline-none focus:ring-1 focus:ring-accent/30 focus:border-accent/20 transition-all leading-relaxed"
                        />
                    </div>

                    {/* Inventory */}
                    <div className="col-span-9 space-y-3">
                        <h3 className="text-ui-10 font-black uppercase tracking-[0.2em] text-accent border-b border-accent/20 pb-2 flex items-center gap-2">
                            <Package size={12} /> Sac à Dos (Interactif)
                        </h3>
                        
                        <div className="bg-app-bg/40 border border-app-border rounded-xl overflow-hidden">
                            <div className="p-4 space-y-4">
                                {(character.inventoryItems ?? []).length === 0 ? (
                                    <div className="py-8 text-center border-2 border-dashed border-app-border/40 rounded-xl">
                                        <Package className="mx-auto text-app-text/10 mb-2" size={32} />
                                        <p className="text-ui-10 font-bold text-app-text/20 uppercase tracking-widest">Le sac à dos est vide</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 gap-3">
                                        {(character.inventoryItems ?? []).map((item) => (
                                            <div key={item.id} className="group flex items-center gap-3 p-3 bg-app-surface/60 border border-app-border/40 rounded-xl hover:border-accent/30 transition-all">
                                                <div className="w-10 h-10 rounded-lg bg-app-bg/40 flex items-center justify-center text-accent/40">
                                                    <Package size={20} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-ui-11 font-black text-app-text uppercase truncate">{item.name}</h4>
                                                    <p className="text-ui-9 text-app-text/40 font-bold uppercase tracking-tighter">
                                                        {item.type} • <span className={
                                                            item.rarity === 'légendaire' ? 'text-etat-alerte' :
                                                            item.rarity === 'rare' ? 'text-etat-info' :
                                                            item.rarity === 'atypique' ? 'text-etat-succes' :
                                                            'text-app-text/40'
                                                        }>{item.rarity}</span> • Qté: {item.quantity}
                                                    </p>
                                                </div>
                                                <button 
                                                    onClick={() => {
                                                        removeInventoryItem(item.id);
                                                        gmToast(`Objet "${item.name}" supprimé`);
                                                    }}
                                                    className="opacity-0 group-hover:opacity-100 p-2 hover:bg-etat-danger/10 hover:text-etat-danger rounded-lg transition-all"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {isAddingItem ? (
                                    <div className="flex gap-2 animate-in fade-in zoom-in-95 duration-300">
                                        <input 
                                            autoFocus
                                            type="text"
                                            value={newItemName}
                                            onChange={(e) => setNewItemName(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && newItemName.trim()) {
                                                    addInventoryItem({
                                                        name: newItemName.trim(),
                                                        type: 'objet',
                                                        rarity: 'commun',
                                                        quantity: 1,
                                                        weight: 0,
                                                        properties: {},
                                                        description: ''
                                                    });
                                                    gmToast(`Objet "${newItemName.trim()}" ajouté !`);
                                                    setNewItemName('');
                                                    setIsAddingItem(false);
                                                }
                                                if (e.key === 'Escape') {
                                                    /* La frappe reste au champ : sans ça elle annulerait la saisie **et** refermerait l'écran derrière. */ e.stopPropagation(); 
                                                    setIsAddingItem(false);
                                                    setNewItemName('');
                                                }
                                            }}
                                            placeholder="Nom de l'objet..."
                                            className="flex-1 bg-app-bg/40 border border-accent/40 rounded-xl px-4 py-2 text-sm text-app-text focus:outline-none focus:ring-1 focus:ring-accent/50"
                                        />
                                        <button 
                                            onClick={() => {
                                                if (newItemName.trim()) {
                                                    addInventoryItem({
                                                        name: newItemName.trim(),
                                                        type: 'objet',
                                                        rarity: 'commun',
                                                        quantity: 1,
                                                        weight: 0,
                                                        properties: {},
                                                        description: ''
                                                    });
                                                    gmToast(`Objet "${newItemName.trim()}" ajouté !`);
                                                    setNewItemName('');
                                                    setIsAddingItem(false);
                                                }
                                            }}
                                            className="p-3 bg-accent text-app-on-accent rounded-xl hover:opacity-90 transition-all font-black"
                                        >
                                            <Check size={16} />
                                        </button>
                                        <button 
                                            onClick={() => {
                                                setIsAddingItem(false);
                                                setNewItemName('');
                                            }}
                                            className="p-3 bg-app-surface border border-app-border text-app-text/40 rounded-xl hover:text-etat-danger transition-all"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <button 
                                        onClick={() => setIsAddingItem(true)}
                                        className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-accent/20 hover:border-accent/50 hover:bg-accent/5 text-accent rounded-xl transition-all text-ui-10 font-black uppercase tracking-[0.2em]"
                                    >
                                        <Plus size={14} />
                                        Ajouter un objet
                                    </button>
                                )}
                            </div>
                        </div>
                        <p className="text-ui-9 text-app-text/20 italic">Ces objets sont interactifs sur le Hub du joueur et peuvent être échangés entre joueurs.</p>
                    </div>

                    {/* Inventory Legacy */}
                    <div className="col-span-9 space-y-3 opacity-60">
                        <h3 className="text-ui-10 font-black uppercase tracking-[0.2em] text-app-text/40 border-b border-app-border/40 pb-2 flex items-center gap-2">
                            <FileText size={12} /> Notes d'Inventaire (Ancien système)
                        </h3>
                        <textarea
                            value={inventory}
                            onChange={e => setInventory(e.target.value)}
                            rows={4}
                            placeholder="Anciennes notes d'inventaire..."
                            className="w-full bg-app-bg/20 border border-app-border rounded-xl p-4 text-sm text-app-text/60 placeholder-app-text/10 resize-none focus:outline-none leading-relaxed font-mono"
                        />
                    </div>

                    {/* Player Notes */}
                    <div className="col-span-9 space-y-3">
                        <h3 className="text-ui-10 font-black uppercase tracking-[0.2em] text-gm-cyan border-b border-gm-cyan/20 pb-2 flex items-center gap-2">
                            <PenTool size={12} /> Notes du Joueur
                            <span className="ml-auto text-ui-9 bg-gm-cyan/10 text-gm-cyan border border-gm-cyan/20 px-2 py-0.5 rounded-full normal-case tracking-normal font-bold">Public Joueur</span>
                        </h3>
                        <textarea
                            value={playerNotes}
                            onChange={e => setPlayerNotes(e.target.value)}
                            rows={4}
                            placeholder="Notes partagées avec le joueur — visible sur son HUB…"
                            className="w-full bg-gm-cyan/10 border border-gm-cyan/10 rounded-xl p-4 text-sm text-app-text placeholder-app-text/20 resize-none focus:outline-none focus:ring-1 focus:ring-gm-cyan/30 focus:border-gm-cyan/20 transition-all leading-relaxed"
                        />
                    </div>

                    {/* GM Notes */}
                    <div className="col-span-9 space-y-3">
                        <h3 className="text-ui-10 font-black uppercase tracking-[0.2em] text-etat-alerte border-b border-etat-alerte/20 pb-2 flex items-center gap-2">
                            <Lock size={12} /> Notes du MJ
                            <span className="ml-auto text-ui-9 bg-etat-alerte/10 text-etat-alerte border border-etat-alerte/20 px-2 py-0.5 rounded-full normal-case tracking-normal font-bold">Privé</span>
                        </h3>
                        <textarea
                            value={gmNotes}
                            onChange={e => setGmNotes(e.target.value)}
                            rows={4}
                            placeholder="Notes secrètes du MJ — jamais visible par les joueurs…"
                            className="w-full bg-etat-alerte/10 border border-etat-alerte/10 rounded-xl p-4 text-sm text-app-text placeholder-app-text/20 resize-none focus:outline-none focus:ring-1 focus:ring-etat-alerte/30 focus:border-etat-alerte/20 transition-all leading-relaxed"
                        />
                    </div>

                    {/* Tablet HUB Configuration */}
                    <div className="col-span-9 space-y-3">
                        <h3 className="text-ui-10 font-black uppercase tracking-[0.2em] text-gm-cyan border-b border-gm-cyan/20 pb-2 flex items-center gap-2">
                            <Tablet size={12} /> Configuration Tablet HUB
                        </h3>
                        <div className="grid grid-cols-3 gap-3">
                            <FieldCheckbox 
                                field={{ id: 'showHP', label: 'Afficher PV', type: 'checkbox', defaultValue: true }} 
                                value={character.hubOptions?.showHP ?? true} 
                                onChange={(val) => updateCharacterHubOptions({ showHP: val })} 
                            />
                            <FieldCheckbox 
                                field={{ id: 'showMP', label: 'Afficher PM', type: 'checkbox', defaultValue: true }} 
                                value={character.hubOptions?.showMP ?? true} 
                                onChange={(val) => updateCharacterHubOptions({ showMP: val })} 
                            />
                            <FieldCheckbox 
                                field={{ id: 'showAP', label: 'Afficher PA', type: 'checkbox', defaultValue: true }} 
                                value={character.hubOptions?.showAP ?? true} 
                                onChange={(val) => updateCharacterHubOptions({ showAP: val })} 
                            />
                            <FieldCheckbox 
                                field={{ id: 'showInventory', label: 'Afficher Inventaire', type: 'checkbox', defaultValue: true }} 
                                value={character.hubOptions?.showInventory ?? true} 
                                onChange={(val) => updateCharacterHubOptions({ showInventory: val })} 
                            />
                            <FieldCheckbox 
                                field={{ id: 'showRelations', label: 'Afficher Relations', type: 'checkbox', defaultValue: true }} 
                                value={character.hubOptions?.showRelations ?? true} 
                                onChange={(val) => updateCharacterHubOptions({ showRelations: val })} 
                            />
                        </div>
                        <p className="text-ui-9 text-app-text/20 italic">Déterminez quels éléments sont visibles par le joueur sur sa tablette.</p>
                    </div>

                    {/* Linked Documents */}
                    <div className="col-span-9 space-y-3">
                        <div className="flex items-center justify-between border-b border-accent/20 pb-2">
                            <h3 className="text-ui-10 font-black uppercase tracking-[0.2em] text-accent flex items-center gap-2">
                                <FileText size={12} /> Documents Liés
                            </h3>
                            <button
                                onClick={() => setMediaBrowserTarget('document')}
                                className="flex items-center gap-1.5 px-3 py-1 text-ui-10 font-black uppercase tracking-widest bg-accent/10 text-accent border border-accent/30 rounded-lg hover:bg-accent/20 transition-all"
                            >
                                + Lier un document
                            </button>
                        </div>
                        {(character.linkedDocumentIds ?? []).length === 0 ? (
                            <div
                                onClick={() => setMediaBrowserTarget('document')}
                                className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed border-app-border hover:border-accent/30 cursor-pointer transition-all group"
                            >
                                <FileText size={24} className="text-app-text/20 group-hover:text-accent/50 transition-colors" />
                                <p className="text-xs text-app-text/20 group-hover:text-app-text/40 transition-colors">Cliquez pour lier un PDF, Word, etc. depuis le Media Hub</p>
                            </div>
                        ) : (
                            <div className="space-y-1.5">
                                {(character.linkedDocumentIds ?? []).map(docId => {
                                    const media = mediaList.find(m => m.id === docId);
                                    const ext = media?.name.split('.').pop()?.toUpperCase() ?? '?';
                                    return (
                                        <div key={docId} className="flex items-center gap-3 px-4 py-2.5 bg-app-bg/40 border border-app-border/40 rounded-xl hover:border-app-border/60 transition-all group">
                                            <FileText size={14} className="text-etat-succes flex-shrink-0" />
                                            <span className="text-ui-9 font-black tracking-widest text-etat-succes bg-etat-succes/10 px-1.5 py-0.5 rounded">{ext}</span>
                                            <button
                                                onClick={() => openDocument(docId)}
                                                className="flex-1 text-left text-sm text-app-text/80 hover:text-app-text transition-colors truncate"
                                            >
                                                {media?.name ?? docId}
                                            </button>
                                            <button
                                                onClick={() => handleRemoveDocument(docId)}
                                                className="opacity-0 group-hover:opacity-100 p-1 text-app-text/20 hover:text-etat-danger transition-all"
                                                title="Supprimer"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                </div>
            </div>

            <AIPromptOverlay
                isOpen={showAIPrompt}
                onClose={() => setShowAIPrompt(false)}
                isGenerating={isGeneratingAIImage}
                title={`Portrait IA : ${character.name}`}
                placeholder="Ex: cape rouge déchirée, tatouages mystiques, regard d'acier..."
                identite={identiteDuPortrait}
                onGenerate={handleGeneratePortrait}
            />
        </div>
    );
};

export default CharacterSheetEditor;
