import { useState } from 'react';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';
import {
    AIDE_MAXIMALE, ATTRIBUTS, EFFETS_HOSTILES, INITIATIVES, LIBELLES_DES_ATTRIBUTS, MISSIONS, NIVEAUX, POSTES, incidentDuD66, niveauDuTotal,
    type Attribut, type BonusDInstallation, type Effets, type IdDePoste, type Initiative, type Niveau, type TypeDInitiative,
} from '../../../../outils/alien/modules/colonie/catalogue.mjs';
import {
    controlerLeChoix, effetsDuLancement, type ColonieVue, type Postes, type TestDOfficier, type Titulaire, type VueColonie,
} from '../../../../outils/alien/modules/colonie/moteur.mjs';
import { reserveProposee } from './ficheDuTitulaire';
import './colonie.css';

/**
 * **La colonie d'ALIEN** — registre § 326, T6 (06/12/2026), au dessin « A corrigé » choisi par David :
 * la fiche et la fin de Cycle côte à côte, dés en ligne, « Forcer » une seule fois et seulement avec
 * les Améliorations de l'I.A. ; la fondation en cinq étapes ; la tablette en lecture seule. Le moteur
 * est `outils/alien/modules/colonie/` ; les dés roulent au poste du meneur.
 */
type Envoyer = (commande: CommandeDeModule) => Promise<ResultatDeModule>;
type Props = { vue: VueColonie; envoyerCommande: Envoyer };
type Envoi = (id: string, charge?: unknown) => Promise<boolean>;

const nombre = (v: FormDataEntryValue | string | null, defaut = 0) => {
    const s = String(v ?? '').trim();
    return s !== '' && Number.isFinite(Number(s)) ? Math.trunc(Number(s)) : defaut;
};
const signe = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const libelle = (a: Attribut) => LIBELLES_DES_ATTRIBUTS[a];
/** « +1 Économie, −1 Science » ; vide : « rien ». */
function texteDesEffets(effets: Effets | null | undefined, tous = 0): string {
    const morceaux = Object.entries(effets ?? {}).filter(([, v]) => v).map(([k, v]) => `${signe(v as number)} ${libelle(k as Attribut)}`);
    if (tous) morceaux.unshift(`${signe(tous)} à chaque attribut`);
    return morceaux.length ? morceaux.join(', ') : 'rien';
}
const nomDuPoste = (p: IdDePoste) => POSTES.find(x => x.id === p)!.nom;
function texteDuBonus(b: BonusDInstallation): string {
    switch (b.sorte) {
        case 'officier': return `+${b.valeur} dé au test du ${nomDuPoste(b.poste)}`;
        case 'jet-de-pj': return `+${b.valeur} aux jets de ${b.competence} ${b.quand}, à la table`;
        case 'jet-d-attribut': return `+${b.valeur} dés au jet de ${libelle(b.attribut)} ${b.quand}`;
        case 'forcer': return 'un test d’officier peut être forcé en fin de Cycle';
        case 'relancer-incident': return 'un jet d’incident peut être relancé en fin de Cycle';
        case 'point-au-hasard': return `+${b.valeur} à un attribut tiré au hasard, à chaque Cycle`;
        case 'capacite': return b.texte;
    }
}
function texteDeLInitiative(i: Initiative): string {
    return i.type === 'installation' ? (i.bonus ?? []).map(texteDuBonus).join(' ; ') : texteDesEffets(i.effets);
}
const TYPES: { id: TypeDInitiative; libelle: string }[] = [{ id: 'politique', libelle: 'Politique' }, { id: 'installation', libelle: 'Installation' }, { id: 'projet', libelle: 'Projet' }];
const libelleDuType = (t: TypeDInitiative) => TYPES.find(x => x.id === t)!.libelle;
const bornes = (n: Niveau) => (n.max === null || !Number.isFinite(n.max) ? `${n.min}+` : `${n.min}-${n.max}`);
const quotas = (n: Niveau | null) => (!n ? 'aucun niveau' : n.politiques === null ? 'sans quota'
    : `${n.politiques} politique${n.politiques > 1 ? 's' : ''} · ${n.installationsOuProjets} installation${(n.installationsOuProjets ?? 0) > 1 ? 's' : ''} ou projet${(n.installationsOuProjets ?? 0) > 1 ? 's' : ''}${n.auMoinsUnProjet ? ', dont au moins un projet' : ''}`);
function prochainNiveau(total: number) {
    const suivant = NIVEAUX.find(n => n.min > total);
    return suivant ? `${total} — encore ${suivant.min - total} point${suivant.min - total > 1 ? 's' : ''} avant ${suivant.nom}` : `${total}`;
}

/** Un envoi qui dit son refus au lieu de le taire. */
function useEnvoi(envoyerCommande: Envoyer) {
    const [erreur, setErreur] = useState<string | null>(null);
    const envoyer: Envoi = async (id, charge = {}) => {
        const r = await envoyerCommande({ id, charge });
        setErreur(r.ok ? null : r.erreur);
        return r.ok;
    };
    return { erreur, envoyer };
}

function Des({ des, avant }: { des: number[]; avant?: number[] }) {
    return (
        <span className="colonie-des" aria-label={`Dés : ${des.join(', ')}`}>
            {des.map((d, i) => <span key={i} className={d === 6 ? 'colonie-six' : ''}>{d}</span>)}
            {avant && <small> (avant de forcer : {avant.join(' ')})</small>}
        </span>
    );
}

function Barre({ valeur }: { valeur: number }) {
    return <span className="colonie-barre" aria-hidden>{Array.from({ length: 10 }, (_, i) => <span key={i} className={i < valeur ? 'colonie-plein' : ''} />)}</span>;
}

// ——— La fiche ———

function Fiche({ c, envoyer }: { c: ColonieVue; envoyer?: Envoi }) {
    const [catastrophe, setCatastrophe] = useState(false);
    const autoreparation = c.initiatives.some(i => i.bonus?.some(b => b.sorte === 'jet-d-attribut'));
    return (
        <section className="colonie-carte" aria-label="Fiche de la colonie">
            <h3>Fiche de la colonie</h3>
            <h4>Attributs</h4>
            <ul className="colonie-attributs">
                {ATTRIBUTS.map(a => (
                    <li key={a}>
                        <span>{libelle(a)}</span><strong>{c.attributs[a]}</strong><Barre valeur={c.attributs[a]} />
                        {envoyer && <button type="button" onClick={() => void envoyer('lancer-attribut', { attribut: a, ...(catastrophe ? { catastrophe: true } : {}) })}
                            aria-label={`Lancer ${libelle(a)}`}>Lancer</button>}
                    </li>
                ))}
            </ul>
            {envoyer && autoreparation && (
                <label className="colonie-case"><input type="checkbox" checked={catastrophe} onChange={e => setCatastrophe(e.target.checked)} />Contre une catastrophe (bonus d’installation)</label>
            )}
            {envoyer && c.dernierJet && (
                <p data-dernier-jet>{libelle(c.dernierJet.attribut)} : <Des des={c.dernierJet.des} /> — <strong>{c.dernierJet.succes} succès</strong>
                    {c.dernierJet.bonus ? <small> (dont {c.dernierJet.bonus} dés d’installation)</small> : null}</p>
            )}
            <h4>Niveau de développement</h4>
            <ol className="colonie-niveaux">
                {NIVEAUX.map(n => <li key={n.id} className={c.niveau?.id === n.id ? 'colonie-ici' : ''} aria-current={c.niveau?.id === n.id ? 'step' : undefined}>{n.nom}<small>{bornes(n)}</small></li>)}
            </ol>
            <p>{prochainNiveau(c.total)}</p>
            <p className="colonie-discret">Quotas du Cycle : {quotas(c.niveau)}</p>
            <h4>Initiatives actives</h4>
            {c.initiatives.length === 0 && <p className="colonie-discret">Aucune.</p>}
            <ul className="colonie-liste">
                {c.initiatives.map(i => (
                    <li key={i.initiativeId}>
                        <span className={`colonie-type colonie-${i.type}`}>{libelleDuType(i.type)}</span>{' '}
                        {i.nom} ({libelle(i.attribut)}) — {texteDeLInitiative(i)}
                        {i.restants !== null && <small> — {i.type === 'projet' ? 'ce Cycle' : `encore ${i.restants} Cycle${i.restants > 1 ? 's' : ''}, verrouillée`}</small>}
                    </li>
                ))}
            </ul>
            <h4>Équipe de commandement</h4>
            <ul className="colonie-liste">
                {POSTES.map(p => {
                    const t = c.postes[p.id];
                    return (
                        <li key={p.id} className="colonie-poste">
                            <span>{p.nom} — {t ? `${t.nom} (${t.pj ? 'PJ' : 'PNJ'})` : <span className="colonie-vacant">vacant</span>}</span>
                            <small>{p.competence} · {p.attribut ? libelle(p.attribut) : 'tous'}{c.bonusDesOfficiers[p.id] ? ` · +${c.bonusDesOfficiers[p.id]} dé` : ''}</small>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

// ——— Le choix des initiatives (fondation et phase 4) ———

function ChoixDesInitiatives({ choisies, setChoisies, niveau, attributs, enCours = [], baties = [] }: {
    choisies: string[]; setChoisies: (ids: string[]) => void; niveau: Niveau | null; attributs?: Record<Attribut, number>;
    enCours?: string[]; baties?: string[];
}) {
    const [type, setType] = useState<TypeDInitiative>('politique');
    const refus = controlerLeChoix(choisies, niveau, { politiquesEnCours: enCours, baties: new Set(baties), attributs });
    const basculer = (id: string) => setChoisies(choisies.includes(id) ? choisies.filter(x => x !== id) : [...choisies, id]);
    return (
        <div className="colonie-choix">
            <p>Quotas : {quotas(niveau)}{enCours.length ? ` · politiques en cours : ${enCours.map(id => INITIATIVES.find(i => i.id === id)?.nom).join(', ')}` : ''}</p>
            <div role="radiogroup" aria-label="Type d’initiative" className="colonie-ligne">
                {TYPES.map(t => <button key={t.id} type="button" role="radio" aria-checked={type === t.id} className={type === t.id ? 'colonie-actif' : ''} onClick={() => setType(t.id)}>{t.libelle}s</button>)}
            </div>
            {ATTRIBUTS.map(a => (
                <fieldset key={a}>
                    <legend>{libelle(a)}</legend>
                    {INITIATIVES.filter(i => i.type === type && i.attribut === a).map(i => {
                        const prise = baties.includes(i.id) || enCours.includes(i.id);
                        return (
                            <label key={i.id} className="colonie-case">
                                <input type="checkbox" checked={choisies.includes(i.id)} disabled={prise && !choisies.includes(i.id)} onChange={() => basculer(i.id)} />
                                <span><strong>{i.nom}</strong> <small>(p. {i.page})</small> — {texteDeLInitiative(i)}
                                    <small> · coût : {texteDesEffets(i.type === 'politique' ? {} : i.type === 'installation' ? { [i.attribut]: -1 } : { economie: -1 })}</small>
                                    {prise && <small> · {baties.includes(i.id) ? 'déjà bâtie' : 'en cours'}</small>}</span>
                            </label>
                        );
                    })}
                </fieldset>
            ))}
            <p>Choisies : {choisies.length ? choisies.map(id => INITIATIVES.find(i => i.id === id)?.nom).join(', ') : 'aucune'}
                {choisies.length > 0 && <> — effet : {texteDesEffets(choisies.reduce<Effets>((s, id) => {
                    const e = effetsDuLancement(INITIATIVES.find(i => i.id === id)!);
                    for (const [k, v] of Object.entries(e)) s[k as Attribut] = (s[k as Attribut] ?? 0) + (v as number);
                    return s;
                }, {}))}</>}</p>
            {refus.map(r => <p key={r} className="colonie-alerte" role="status">{r}</p>)}
        </div>
    );
}

// ——— La fondation ———

const ETAPES = ['Nom et planète', 'Mission et sponsors', 'Attributs', 'Initiatives de départ', 'Équipe'];
const vacants = (): Postes => Object.fromEntries(POSTES.map(p => [p.id, null])) as Postes;

function ChoixDuTitulaire({ poste, titulaire, personnages, changer }: { poste: IdDePoste; titulaire: Titulaire | null; personnages: { id: string; nom: string }[]; changer: (t: Titulaire | null) => void }) {
    const valeur = !titulaire ? '' : titulaire.pj ? titulaire.id : '__pnj';
    return (
        <div className="colonie-ligne">
            <strong className="colonie-nom-poste">{nomDuPoste(poste)}</strong>
            <label>Titulaire
                <select value={valeur} aria-label={`Titulaire : ${nomDuPoste(poste)}`} onChange={e => {
                    const v = e.target.value;
                    if (!v) changer(null);
                    else if (v === '__pnj') changer({ id: `pnj-${poste}-${Date.now().toString(36)}`, nom: titulaire && !titulaire.pj ? titulaire.nom : 'PNJ', pj: false });
                    else changer({ id: v, nom: personnages.find(p => p.id === v)?.nom ?? v, pj: true });
                }}>
                    <option value="">vacant</option>
                    {personnages.map(p => <option key={p.id} value={p.id}>{p.nom} (PJ)</option>)}
                    <option value="__pnj">un PNJ…</option>
                </select>
            </label>
            {/* Le nom part quand on quitte le champ : une commande par frappe referait l'écran sous les doigts. */}
            {titulaire && !titulaire.pj && <label>Nom du PNJ<input key={titulaire.id} defaultValue={titulaire.nom} maxLength={80} aria-label={`Nom du PNJ : ${nomDuPoste(poste)}`}
                onBlur={e => { const nom = e.target.value.trim() || 'PNJ'; if (nom !== titulaire.nom) changer({ ...titulaire, nom }); }} /></label>}
        </div>
    );
}

function Fondation({ vue, envoyer }: { vue: VueColonie; envoyer: Envoi }) {
    const b = vue.brouillon!;
    const [etape, setEtape] = useState(0);
    const [initiatives, setInitiatives] = useState<string[]>([]);
    const [postes, setPostes] = useState<Postes>(vacants);
    const mission = MISSIONS.find(m => m.id === b.missionId);
    const apercu = vue.apercu;
    const champs = (charge: Record<string, unknown>) => void envoyer('fondation', { geste: 'champs', ...charge });
    return (
        <section aria-label="Fonder la colonie">
            <h2>Fonder la colonie</h2>
            <p className="colonie-discret">Building Better Worlds, p. 279 et 285-286</p>
            <ol className="colonie-etapes">
                {ETAPES.map((e, i) => <li key={e}><button type="button" className={i === etape ? 'colonie-actif' : ''} aria-current={i === etape ? 'step' : undefined} onClick={() => setEtape(i)}>{i + 1} {e}</button></li>)}
            </ol>
            <p className="colonie-carte colonie-resume">
                {b.nom || 'Sans nom'}{b.planete ? ` · ${b.planete}` : ''}{b.region ? ` · région ${b.region}` : ''}{b.potentielRegion ? `, ${signe(b.potentielRegion)} au Potentiel` : ''}<br />
                Mission : {mission ? `${mission.nom}${b.missionD66 ? ` (D66 = ${b.missionD66})` : ''}` : 'à choisir'} · Sponsors : {b.sponsors.length ? b.sponsors.join(', ') : 'à choisir'}
                {b.sponsorsD6 ? ` (2D6 = ${b.sponsorsD6[0]})` : ''}
            </p>
            {etape === 0 && (
                <form key={`${b.nom}|${b.planete}|${b.region}|${b.potentielRegion}`} className="colonie-carte" aria-label="Nom et planète" onSubmit={e => {
                    e.preventDefault(); const f = new FormData(e.currentTarget);
                    champs({ nom: String(f.get('nom')), planete: String(f.get('planete')), region: String(f.get('region')), potentielRegion: Math.max(-3, Math.min(3, nombre(f.get('potentielRegion')))) });
                    setEtape(1);
                }}>
                    <div className="colonie-ligne">
                        <label>Nom de la colonie<input name="nom" maxLength={80} defaultValue={b.nom} required /></label>
                        <label>Planète<input name="planete" maxLength={80} defaultValue={b.planete} /></label>
                    </div>
                    <div className="colonie-ligne">
                        <label>Région<input name="region" maxLength={80} defaultValue={b.region} /></label>
                        <label>Potentiel de la région<input name="potentielRegion" type="number" min={-3} max={3} defaultValue={b.potentielRegion} /></label>
                    </div>
                    <p className="colonie-discret">Planète et région se tirent aussi dans Table-OS ; le potentiel de la région s’ajoute au Potentiel de départ.</p>
                    <button type="submit">Suivant : mission et sponsors</button>
                </form>
            )}
            {etape === 1 && (
                <div className="colonie-carte">
                    <div className="colonie-ligne">
                        <label>Mission principale
                            <select value={b.missionId ?? ''} aria-label="Mission principale" onChange={e => champs({ missionId: e.target.value || null })}>
                                <option value="">à choisir</option>
                                {MISSIONS.map(m => <option key={m.id} value={m.id}>{m.nom} — {texteDesEffets(m.modificateurs)}</option>)}
                            </select>
                        </label>
                        <button type="button" onClick={() => void envoyer('fondation', { geste: 'tirer', quoi: 'mission' })}>Tirer au D66</button>
                    </div>
                    <form key={b.sponsors.join('|')} className="colonie-ligne" aria-label="Sponsors" onSubmit={e => {
                        e.preventDefault();
                        champs({ sponsors: String(new FormData(e.currentTarget).get('sponsors')).split(',').map(s => s.trim()).filter(Boolean).slice(0, 4) });
                    }}>
                        <label>Sponsors (séparés par des virgules)<input name="sponsors" defaultValue={b.sponsors.join(', ')} maxLength={330} /></label>
                        <button type="submit">Noter</button>
                        <button type="button" onClick={() => void envoyer('fondation', { geste: 'tirer', quoi: 'sponsors' })}>Tirer au 2D6</button>
                    </form>
                    <button type="button" onClick={() => setEtape(2)}>Suivant : attributs</button>
                </div>
            )}
            {etape === 2 && (
                <div className="colonie-carte">
                    <div className="colonie-ligne colonie-entete"><h3>Attributs</h3><button type="button" onClick={() => void envoyer('fondation', { geste: 'tirer', quoi: 'd3' })}>Tirer les D3</button></div>
                    <table className="colonie-table">
                        <thead><tr><th>Attribut</th><th>D3+1</th><th>Mission</th><th>Région</th><th>Total</th></tr></thead>
                        <tbody>
                            {ATTRIBUTS.map(a => {
                                const m = mission?.modificateurs[a] ?? 0, r = a === 'potentiel' ? b.potentielRegion : 0;
                                return (
                                    <tr key={a}>
                                        <th scope="row">{libelle(a)}</th>
                                        <td><input type="number" min={2} max={4} aria-label={`D3+1 : ${libelle(a)}`} value={b.d3?.[a] ?? ''} placeholder="—"
                                            onChange={e => { const v = nombre(e.target.value); if (v >= 2 && v <= 4) void envoyer('fondation', { geste: 'd3', attribut: a, valeur: v }); }} /></td>
                                        <td>{m ? signe(m) : '—'}</td><td>{r ? signe(r) : '—'}</td>
                                        <td><strong>{apercu ? apercu.attributs[a] : '—'}</strong></td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                    <p className="colonie-discret">Un attribut vaut au moins 1.</p>
                    {apercu && <p>Total {apercu.total} — {apercu.niveau ? `${apercu.niveau.nom} (${bornes(apercu.niveau)})` : 'aucun niveau'} · quotas : {quotas(apercu.niveau)}</p>}
                    <button type="button" disabled={!apercu} onClick={() => setEtape(3)}>Suivant : initiatives de départ</button>
                </div>
            )}
            {etape === 3 && (
                <div className="colonie-carte">
                    {apercu ? <ChoixDesInitiatives choisies={initiatives} setChoisies={setInitiatives} niveau={apercu.niveau} attributs={apercu.attributs} />
                        : <p className="colonie-alerte">Tire d’abord les D3 (étape 3).</p>}
                    <button type="button" onClick={() => setEtape(4)}>Suivant : équipe</button>
                </div>
            )}
            {etape === 4 && (
                <div className="colonie-carte">
                    {POSTES.map(p => <ChoixDuTitulaire key={p.id} poste={p.id} titulaire={postes[p.id]} personnages={vue.personnages ?? []} changer={t => setPostes(x => ({ ...x, [p.id]: t }))} />)}
                    <p className="colonie-discret">Un poste vacant ne teste pas en fin de Cycle : son attribut ne bouge pas.</p>
                    <button type="button" className="colonie-principal" onClick={() => void envoyer('fonder', { initiatives, postes })}>Fonder la colonie</button>
                </div>
            )}
            <div className="colonie-ligne colonie-pied">
                <button type="button" onClick={() => setEtape(e => Math.max(0, e - 1))} disabled={etape === 0}>Retour</button>
                <button type="button" onClick={() => { if (window.confirm('Abandonner cette fondation ?')) void envoyer('fondation', { geste: 'abandonner' }); }}>Abandonner</button>
            </div>
        </section>
    );
}

// ——— La fin de Cycle ———

const PHASES = ['Incidents', 'Commandement', 'Évolution', 'Initiatives'];

/** « Empathie 5 + COMMANDEMENT 2 + aide 1 = 8 dés » ; une réserve saisie seule : « 5 dés ». */
function texteDeLaReserve(t: TestDOfficier) {
    const morceaux = [t.detail ?? `réserve ${t.base}`, ...(t.aide ? [`aide ${t.aide}`] : []), ...(t.bonus ? [`installation ${t.bonus}`] : [])];
    return !t.detail && morceaux.length === 1 ? `${t.base} dés` : `${morceaux.join(' + ')} = ${t.base + t.aide + t.bonus} dés`;
}

function LigneDOfficier({ poste, titulaire, test, bonus, peutForcer, envoyer }: {
    poste: IdDePoste; titulaire: Titulaire | null; test?: TestDOfficier; bonus: number; peutForcer: boolean; envoyer: Envoi;
}) {
    const p = POSTES.find(x => x.id === poste)!;
    const propose = reserveProposee(poste, titulaire);
    if (!titulaire) {
        return (
            <tr data-poste={poste}>
                <th scope="row"><span className="colonie-vacant">vacant</span><small>{p.nom}</small></th>
                <td colSpan={5} className="colonie-vacant">Poste vacant : pas de test, {p.attribut ? `${libelle(p.attribut)} inchangé` : 'aucun point réparti'}.</td>
            </tr>
        );
    }
    if (test) {
        return (
            <tr data-poste={poste}>
                <th scope="row">{titulaire.nom} ({titulaire.pj ? 'PJ' : 'PNJ'})<small>{p.nom}</small></th>
                <td>{texteDeLaReserve(test)}</td>
                <td><Des des={test.des} avant={test.desAvantForce} /></td>
                <td><strong className={test.succes === 0 ? 'colonie-alerte' : test.succes >= 2 ? 'colonie-bon' : ''}>{test.succes}</strong></td>
                <td>{test.succes === 0 ? '0 succès' : test.succes === 1 ? '1 succès' : `${test.succes} succès`} : {texteDesEffets(test.effets)}{p.attribut === null && test.succes !== 1 ? ' (au hasard)' : ''}{test.force ? ' · forcé' : ''}</td>
                <td>{peutForcer && <button type="button" onClick={() => void envoyer('cycle', { geste: 'forcer', poste })}>Forcer (I.A., une fois)</button>}</td>
            </tr>
        );
    }
    const base = propose && 'base' in propose ? propose.base : undefined;
    return (
        <tr data-poste={poste}>
            <th scope="row">{titulaire.nom} ({titulaire.pj ? 'PJ' : 'PNJ'})<small>{p.nom}</small></th>
            <td colSpan={5}>
                <form key={`${poste}:${base ?? ''}`} className="colonie-ligne" aria-label={`Test : ${p.nom}`} onSubmit={e => {
                    e.preventDefault(); const f = new FormData(e.currentTarget);
                    const b = nombre(f.get('base'));
                    void envoyer('cycle', { geste: 'tester', poste, base: b, aide: nombre(f.get('aide')),
                        ...(propose && 'base' in propose && propose.base === b ? { detail: propose.detail } : {}) });
                }}>
                    <label>Réserve ({p.competence} + attribut)<input name="base" type="number" min={0} max={20} required defaultValue={base} /></label>
                    <label>Aide<input name="aide" type="number" min={0} max={AIDE_MAXIMALE} defaultValue={0} /></label>
                    {bonus > 0 && <span>+{bonus} dé d’installation</span>}
                    <button type="submit">Lancer</button>
                </form>
                {propose && ('base' in propose ? <small>Lu sur la fiche : {propose.detail}</small> : <small className="colonie-alerte">{propose.erreur}</small>)}
            </td>
        </tr>
    );
}

function FinDeCycle({ c, envoyer }: { c: ColonieVue; envoyer: Envoi }) {
    const f = c.finDeCycle;
    const [choisies, setChoisies] = useState<string[]>([]);
    if (c.echec) return <section className="colonie-carte" aria-label="Fin de Cycle"><h3>La colonie a échoué</h3><p>Un attribut est tombé à 0 au Cycle {c.cycle} : la colonie se disperse (p. 288). « Remettre à zéro » pour en fonder une autre.</p></section>;
    if (!f) {
        return (
            <section className="colonie-carte" aria-label="Fin de Cycle">
                <h3>Fin du Cycle {c.cycle}</h3>
                <fieldset>
                    <legend>Effets hostiles (un D66 d’incident de plus chacun)</legend>
                    {EFFETS_HOSTILES.map(e => (
                        <label key={e.id} className="colonie-case">
                            <input type="checkbox" checked={c.effetsHostiles.includes(e.id)}
                                onChange={ev => void envoyer('effets-hostiles', { ids: ev.target.checked ? [...c.effetsHostiles, e.id] : c.effetsHostiles.filter(x => x !== e.id) })} />{e.nom}
                        </label>
                    ))}
                </fieldset>
                <button type="button" className="colonie-principal" onClick={() => void envoyer('cycle', { geste: 'commencer' })}>Commencer la fin du Cycle {c.cycle}</button>
            </section>
        );
    }
    const incident = f.incidents ? incidentDuD66(f.incidents.garde) : null;
    const forceDeja = Object.values(f.commandement).some(t => t?.force);
    const enCours = c.initiatives.filter(i => i.type === 'politique').map(i => i.initiativeId);
    const baties = c.initiatives.filter(i => i.type === 'installation').map(i => i.initiativeId);
    return (
        <section className="colonie-carte" aria-label="Fin de Cycle">
            <h3>Fin du Cycle {c.cycle}</h3>
            <ol className="colonie-phases">
                {PHASES.map((p, i) => <li key={p} className={f.phase === i + 1 ? 'colonie-ici' : f.phase > i + 1 ? 'colonie-faite' : ''} aria-current={f.phase === i + 1 ? 'step' : undefined}>
                    {i + 1} {p}<small>{f.phase > i + 1 ? 'faite' : f.phase === i + 1 ? 'en cours' : ' '}</small></li>)}
            </ol>
            {f.incidents && (
                <p data-incidents>Phase 1 : {f.incidents.des.length} D66{c.effetsHostiles.length ? ` (${c.effetsHostiles.length} effet${c.effetsHostiles.length > 1 ? 's' : ''} hostile${c.effetsHostiles.length > 1 ? 's' : ''})` : ''} : {f.incidents.des.join(' et ')} — {f.incidents.garde} gardé
                    {f.incidents.relance ? ` (relancé : ${f.incidents.relance.avant})` : ''} : {incident?.texte} <strong>{texteDesEffets(incident?.effets, incident?.tous)}</strong>
                    {incident?.pnj ? ` · un PNJ de l’équipe est ${incident.pnj === 'tue' ? 'tué' : 'malade'}` : ''}</p>
            )}
            {f.phase === 1 && (
                <div className="colonie-ligne">
                    {!f.incidents && <button type="button" onClick={() => void envoyer('cycle', { geste: 'incidents' })}>Tirer {1 + c.effetsHostiles.length} D66 d’incident</button>}
                    {!f.incidents && <button type="button" onClick={() => void envoyer('cycle', { geste: 'annuler' })}>Annuler</button>}
                    {f.incidents && c.peutRelancerIncident && !f.incidents.relance && f.incidents.des.map((d, i) => (
                        <button key={i} type="button" onClick={() => void envoyer('cycle', { geste: 'relancer-incident', index: i })}>Relancer le {d} (Durcissement)</button>
                    ))}
                    {f.incidents && <button type="button" className="colonie-principal" onClick={() => void envoyer('cycle', { geste: 'confirmer' })}>Confirmer la phase 1</button>}
                </div>
            )}
            {f.phase >= 2 && (
                <>
                    <h4>Phase 2 — jets de commandement</h4>
                    <div className="colonie-defile">
                        <table className="colonie-table colonie-commandement">
                            <thead><tr><th>Officier</th><th>Réserve</th><th>Dés</th><th>Succès</th><th>Effet</th><th></th></tr></thead>
                            <tbody>
                                {POSTES.map(p => (
                                    <LigneDOfficier key={p.id} poste={p.id} titulaire={c.postes[p.id]} test={f.commandement[p.id]} bonus={c.bonusDesOfficiers[p.id]}
                                        peutForcer={f.phase === 2 && c.peutForcer && !forceDeja && !!f.commandement[p.id]} envoyer={envoyer} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <p className="colonie-discret">Réserve : attribut du personnage + compétence clé, aide jusqu’à {AIDE_MAXIMALE} dés (p. 288). 0 succès : −1 ; 1 : rien ; 2 ou plus : +1. Le Superviseur répartit ±2 au hasard.</p>
                    {f.phase === 2 && <button type="button" className="colonie-principal" onClick={() => void envoyer('cycle', { geste: 'confirmer' })}>Confirmer la phase 2</button>}
                </>
            )}
            {f.phase >= 3 && f.evolution && (
                <>
                    <h4>Phase 3 — évolution</h4>
                    {f.marche && <p>Place du marché : {texteDesEffets(f.marche)}.</p>}
                    <p data-evolution>Total {f.evolution.total} : {(() => {
                        const avant = NIVEAUX.findIndex(n => n.id === f.evolution!.avant), apres = NIVEAUX.findIndex(n => n.id === f.evolution!.apres);
                        const nom = NIVEAUX[apres]?.nom ?? 'aucun niveau';
                        return apres > avant ? `montée de niveau : ${nom}` : apres < avant ? `descente de niveau : ${nom}` : `${nom}, inchangé`;
                    })()}.</p>
                    {f.evolution.echec.length > 0 && <p className="colonie-alerte" role="alert">{f.evolution.echec.map(libelle).join(', ')} à 0 : la colonie échoue.</p>}
                    <p className="colonie-discret">Une montée ou une descente : la meneuse en décide les suites (percée de mission, récompenses, revers).</p>
                    {f.phase === 3 && <button type="button" className="colonie-principal" onClick={() => void envoyer('cycle', { geste: 'confirmer' })}>{f.evolution.echec.length ? 'Constater l’échec' : 'Confirmer la phase 3'}</button>}
                </>
            )}
            {f.phase === 4 && (
                <>
                    <h4>Phase 4 — initiatives du Cycle {c.cycle + 1}</h4>
                    <ChoixDesInitiatives choisies={choisies} setChoisies={setChoisies} niveau={niveauDuTotal(c.total)} attributs={c.attributs} enCours={enCours} baties={baties} />
                    <button type="button" className="colonie-principal" onClick={() => void envoyer('cycle', { geste: 'clore', initiatives: choisies }).then(ok => { if (ok) setChoisies([]); })}>Clore le Cycle {c.cycle}</button>
                </>
            )}
        </section>
    );
}

function Historique({ c }: { c: ColonieVue }) {
    if (!c.historique.length) return null;
    const nom = (id: string | null) => NIVEAUX.find(n => n.id === id)?.nom ?? 'aucun niveau';
    return (
        <section className="colonie-carte" aria-label="Cycles passés">
            <h3>Cycles passés</h3>
            <ol className="colonie-liste" reversed>
                {[...c.historique].reverse().map(h => {
                    const incident = h.incident ? incidentDuD66(h.incident) : null;
                    return (
                        <li key={h.cycle}>Cycle {h.cycle} — {nom(h.niveauApres)}, total {h.total}
                            {h.niveauApres !== h.niveauAvant && <span className="colonie-bon"> : {NIVEAUX.findIndex(n => n.id === h.niveauApres) > NIVEAUX.findIndex(n => n.id === h.niveauAvant) ? 'montée' : 'descente'} de niveau</span>}
                            {incident && <> · incident {h.incident} : {incident.texte}</>}
                            {Object.keys(h.variations).length > 0 && <small> · {texteDesEffets(h.variations)}</small>}
                            {h.echec && <strong className="colonie-alerte"> · échec</strong>}
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

function ModifierLEquipe({ c, personnages, envoyer }: { c: ColonieVue; personnages: { id: string; nom: string }[]; envoyer: Envoi }) {
    return (
        <details className="colonie-carte">
            <summary>Modifier l’équipe de commandement</summary>
            {POSTES.map(p => <ChoixDuTitulaire key={`${p.id}:${JSON.stringify(c.postes[p.id])}`} poste={p.id} titulaire={c.postes[p.id]} personnages={personnages}
                changer={t => void envoyer('poste', { poste: p.id, titulaire: t && !t.pj && !t.nom.trim() ? { ...t, nom: 'PNJ' } : t })} />)}
        </details>
    );
}

// ——— Le pupitre du meneur ———

export function PupitreColonie({ vue, envoyerCommande }: Props) {
    const { erreur, envoyer } = useEnvoi(envoyerCommande);
    const c = vue.colonie;
    return (
        <section className="gmos-colonie" aria-label="La colonie — meneur">
            {erreur && <p role="alert" className="colonie-alerte">{erreur}</p>}
            {!c && !vue.brouillon && (
                <>
                    <h2>La colonie</h2>
                    <p>Aucune colonie fondée. La fondation suit Building Better Worlds (p. 279 et 285) : nom et planète, mission et sponsors, D3+1 par attribut, initiatives de départ, équipe.</p>
                    <button type="button" className="colonie-principal" onClick={() => void envoyer('fondation', { geste: 'ouvrir' })}>Fonder une colonie</button>
                </>
            )}
            {!c && vue.brouillon && <Fondation vue={vue} envoyer={envoyer} />}
            {c && (
                <>
                    <header className="colonie-titre">
                        <h2>La colonie — {c.nom}</h2>
                        <p className="colonie-discret">{c.planete ? `${c.planete} · ` : ''}{c.mission ? `${c.mission.nom} · ` : ''}Cycle {c.cycle} · {c.niveau ? c.niveau.nom : 'aucun niveau'} (total {c.total})
                            {c.sponsors.length ? ` · sponsors : ${c.sponsors.join(', ')}` : ''}</p>
                    </header>
                    <div className="colonie-colonnes">
                        <div><Fiche c={c} envoyer={envoyer} /><ModifierLEquipe c={c} personnages={vue.personnages ?? []} envoyer={envoyer} /></div>
                        <div><FinDeCycle key={c.cycle} c={c} envoyer={envoyer} /><Historique c={c} /></div>
                    </div>
                    <p><button type="button" onClick={() => { if (window.confirm(`Remettre la colonie à zéro ? ${c.nom}, ses initiatives et son historique seront effacés.`)) void envoyer('reinitialiser'); }}>Remettre à zéro</button></p>
                </>
            )}
        </section>
    );
}

// ——— La tablette ———

export function VueColonieJoueur({ vue }: Props) {
    const c = vue.colonie;
    if (!c) return <section className="gmos-colonie" aria-label="La colonie"><h2>La colonie</h2><p className="colonie-discret">La meneuse n’a pas encore fondé de colonie.</p></section>;
    return (
        <section className="gmos-colonie gmos-colonie-tablette" aria-label="La colonie">
            <header className="colonie-titre colonie-carte">
                <h2>La colonie — {c.nom}</h2>
                <p className="colonie-discret">Cycle {c.cycle} · {c.niveau ? `${c.niveau.nom}` : 'aucun niveau'} (total {c.total})</p>
                <small className="colonie-etiquette">Lecture seule — la meneuse tient la colonie</small>
            </header>
            <section className="colonie-carte" aria-label="Attributs">
                <h3>Attributs</h3>
                <ul className="colonie-tuiles">
                    {ATTRIBUTS.map(a => <li key={a}><span>{libelle(a)}</span><strong>{c.attributs[a]}</strong><Barre valeur={c.attributs[a]} /></li>)}
                </ul>
            </section>
            <section className="colonie-carte" aria-label="Niveau"><h3>Niveau</h3><p>{c.niveau ? `${c.niveau.nom} (${bornes(c.niveau)})` : 'aucun niveau'} — {prochainNiveau(c.total)}</p></section>
            <section className="colonie-carte" aria-label="Initiatives actives">
                <h3>Initiatives actives</h3>
                <ul className="colonie-liste">
                    {c.initiatives.map(i => <li key={i.initiativeId}><small className={`colonie-${i.type}`}>{libelleDuType(i.type).toUpperCase()}</small> · {i.nom}
                        {i.type === 'installation' ? ` — ${texteDeLInitiative(i)}` : i.restants !== null ? ` — ${i.type === 'projet' ? 'ce Cycle' : `encore ${i.restants} Cycle${i.restants > 1 ? 's' : ''}`}` : ''}</li>)}
                    {c.initiatives.length === 0 && <li className="colonie-discret">Aucune.</li>}
                </ul>
            </section>
            <section className="colonie-carte" aria-label="Équipe de commandement">
                <h3>Équipe de commandement</h3>
                <ul className="colonie-liste">
                    {POSTES.map(p => <li key={p.id} className="colonie-poste"><span>{p.nom}</span>{c.postes[p.id] ? <span>{c.postes[p.id]!.nom}</span> : <span className="colonie-vacant">vacant</span>}</li>)}
                </ul>
            </section>
            <Historique c={c} />
        </section>
    );
}
