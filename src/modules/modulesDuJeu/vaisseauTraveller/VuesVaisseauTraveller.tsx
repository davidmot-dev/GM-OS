import { useState } from 'react';
import type { CommandeDeModule, ResultatDeModule } from '../protocole';
import type { Poste, Role, Vaisseau, VueVaisseau } from '../../../../outils/traveller/vaisseau/moteur.mjs';
import { ROLES, SALAIRES, VAISSEAUX_DU_LIVRE, carburantDuSaut, energieDuSaut } from '../../../../outils/traveller/vaisseau/moteur.mjs';
import '../../../../outils/traveller/vaisseau/style.css';
import { CommerceEquipage, CommerceTraveller } from './CommerceTraveller';
import { CombatEquipage, CombatSpatialTraveller } from './CombatSpatialTraveller';
import { AtlasEquipage, AtlasTraveller } from './AtlasTraveller';
import { FlotteEquipage, FlotteTraveller } from './FlotteTraveller';

/**
 * **Vaisseau et sauts — Traveller** (TRV-M1, 27/11/2026 ; spécification
 * `documentation/Planning/2026-11-27-traveller-vaisseau-et-sauts.md`). Dessin Stitch choisi par David
 * le 27/11 : « Les deux, sans les ajouts ». Le pupitre du meneur en trois colonnes — le vaisseau et ses
 * postes ; le saut et le ravitaillement ; la période de maintenance et le journal — et la vue de
 * l'équipage, en lecture seule, sur les tablettes. Les deux tests du saut se lancent au panneau de
 * jet : le meneur saisit ici l'Effet obtenu (décision « Effet saisi »). Moteur :
 * `outils/traveller/vaisseau/`.
 *
 * TRV-M2 (28/11/2026) : un second onglet, « Commerce » (`CommerceTraveller.tsx`), sur le même état ;
 * la tablette voit aussi la caisse et la soute. TRV-M3 (28/11/2026) : un troisième, « Combat »
 * (`CombatSpatialTraveller.tsx`) ; la tablette voit le combat en cours. TRV-M4 (28/11/2026) : un quatrième,
 * « Atlas » (`AtlasTraveller.tsx`) ; la tablette voit la carte des mondes connus. TRV-M5 (28/11/2026) : un
 * cinquième, « Flotte » (`FlotteTraveller.tsx`), la bataille entre flottes de *Garde Haute* ; la tablette la voit.
 */
type Envoyer = (commande: CommandeDeModule) => Promise<ResultatDeModule>;
type Props = { vue: VueVaisseau; envoyerCommande: Envoyer };

const fmt = (n: number) => new Intl.NumberFormat('fr-FR').format(n);
const entier = (t: string, defaut = 0) => (t.trim() !== '' && Number.isFinite(Number(t)) ? Math.trunc(Number(t)) : defaut);
const signe = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

function useEnvoi(envoyerCommande: Envoyer) {
    const [erreur, setErreur] = useState<string | null>(null);
    const envoyer = async (id: string, charge: unknown = {}) => {
        const r = await envoyerCommande({ id, charge } as CommandeDeModule);
        setErreur(r.ok ? null : r.erreur);
        return r.ok;
    };
    return { erreur, envoyer };
}

/** « Franc-Marchand, Type A — 200 t — p. 190 » ; un vaisseau libre dit seulement son tonnage. */
function modeleDe(v: Vaisseau) {
    const m = VAISSEAUX_DU_LIVRE.find(x => x.id === v.modele);
    return m ? `${m.nom}${m.type ? `, Type ${m.type}` : ''} — ${v.tonnage} t — p. ${m.page}` : `Vaisseau libre — ${v.tonnage} t`;
}

/** Une valeur que le meneur corrige : envoyée quand il quitte le champ. */
function Corrigeable({ libelle, valeur, champ, max, envoyer, suffixe }: {
    libelle: string; valeur: number; champ: string; max?: number; suffixe?: string;
    envoyer: (id: string, charge?: unknown) => Promise<boolean>;
}) {
    const [texte, setTexte] = useState<string | null>(null);
    return (
        <div>
            <span>{libelle}</span>
            <span className="trv-valeur">
                <input type="number" aria-label={libelle} min={0} value={texte ?? String(valeur)}
                    onChange={e => setTexte(e.target.value)}
                    onBlur={() => { if (texte !== null && entier(texte, valeur) !== valeur) void envoyer('modifier-vaisseau', { [champ]: entier(texte, valeur) }); setTexte(null); }} />
                {max !== undefined && <>/{max}</>}{suffixe}
            </span>
        </div>
    );
}

function ChoixDuVaisseau({ envoyer, actuel }: { envoyer: (id: string, charge?: unknown) => Promise<boolean>; actuel?: string | null }) {
    const [modele, setModele] = useState(actuel ?? 'franc-marchand');
    const [nom, setNom] = useState('');
    return (
        <div className="trv-ligne" data-choix-du-vaisseau>
            <select aria-label="Vaisseau du livre" value={modele} onChange={e => setModele(e.target.value)}>
                {VAISSEAUX_DU_LIVRE.map(m => <option key={m.id} value={m.id}>{m.nom}{m.type ? ` (Type ${m.type})` : ''} — {m.tonnage} t, Saut {m.saut}</option>)}
            </select>
            <input aria-label="Nom du vaisseau" placeholder="Nom" value={nom} onChange={e => setNom(e.target.value)} />
            <button type="button" className="trv-principal" onClick={() => void envoyer('choisir-vaisseau', { modele, ...(nom.trim() ? { nom: nom.trim() } : {}) })}>Vaisseau du livre</button>
            <button type="button" onClick={() => void envoyer('choisir-vaisseau', { vaisseau: { nom: nom.trim() || 'Vaisseau' } })}>Vaisseau libre</button>
        </div>
    );
}

function Postes({ vue, envoyer }: { vue: VueVaisseau; envoyer: (id: string, charge?: unknown) => Promise<boolean> }) {
    const v = vue.vaisseau!;
    const [role, setRole] = useState<Role>('Pilote');
    const [occupant, setOccupant] = useState('');
    const [nomPnj, setNomPnj] = useState('');
    const personnages = vue.personnages ?? [];
    const ajouter = () => {
        const pj = personnages.find(p => p.id === occupant);
        const nom = pj?.nom ?? (nomPnj.trim() || 'PNJ engagé');
        void envoyer('poste', { poste: { role, nom, salarie: !pj, ...(pj ? { personnageId: pj.id } : {}) } });
        setNomPnj('');
    };
    const changer = (p: Poste, maj: Partial<Poste>) => void envoyer('poste', { poste: { ...p, ...maj } });
    return (
        <>
            <h4>Postes</h4>
            <table data-postes>
                <thead><tr><th>Rôle</th><th>Occupant</th><th>Salarié</th><th className="trv-valeur">Salaire</th><th /></tr></thead>
                <tbody>
                    {v.postes.map(p => (
                        <tr key={p.id}>
                            <td><strong>{p.role}</strong></td><td>{p.nom}</td>
                            <td><input type="checkbox" aria-label={`${p.role} salarié`} checked={p.salarie} onChange={e => changer(p, { salarie: e.target.checked })} /></td>
                            <td className="trv-valeur">{p.salarie && SALAIRES[p.role] ? `${fmt(SALAIRES[p.role])} Cr` : '—'}</td>
                            <td><button type="button" aria-label={`Retirer ${p.role}`} onClick={() => void envoyer('supprimer-poste', { posteId: p.id })}>×</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="trv-ligne">
                <select aria-label="Rôle du poste" value={role} onChange={e => setRole(e.target.value as Role)}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <select aria-label="Occupant du poste" value={occupant} onChange={e => setOccupant(e.target.value)}>
                    <option value="">PNJ engagé</option>
                    {personnages.map(p => <option key={p.id} value={p.id}>{p.nom}</option>)}
                </select>
                {!occupant && <input aria-label="Nom du PNJ" placeholder="Nom du PNJ" value={nomPnj} onChange={e => setNomPnj(e.target.value)} />}
                <button type="button" onClick={ajouter}>Ajouter un poste</button>
            </div>
        </>
    );
}

function Saut({ vue, envoyer }: { vue: VueVaisseau; envoyer: (id: string, charge?: unknown) => Promise<boolean> }) {
    const v = vue.vaisseau!;
    const s = vue.saut;
    const [parsecs, setParsecs] = useState('1');
    const [dansLes100, setDansLes100] = useState(false);
    const [effetA, setEffetA] = useState('');
    const [effetI, setEffetI] = useState('');
    const [tonnes, setTonnes] = useState(String(Math.max(0, Math.round((v.carburantMax - v.carburant) * 10) / 10)));
    const [source, setSource] = useState<'astroport-raffine' | 'astroport-non-raffine' | 'ecopage'>('astroport-raffine');
    const p = s?.parsecs ?? Math.max(1, entier(parsecs, 1));
    const energie = energieDuSaut(v, s?.obscuration ?? false);
    return (
        <>
            {!s && (
                <div className="trv-carte">
                    <div className="trv-ligne">
                        <label>Parsecs <input type="number" aria-label="Parsecs" min={1} max={9} value={parsecs} onChange={e => setParsecs(e.target.value)} /></label>
                        <label><input type="checkbox" checked={dansLes100} onChange={e => setDansLes100(e.target.checked)} /> Dans la limite des 100 diamètres</label>
                    </div>
                    <button type="button" className="trv-principal" onClick={() => void envoyer('preparer-saut', { parsecs: p, dansLes100 })} disabled={!vue.derive?.sautPossible}>
                        Préparer le saut
                    </button>
                    {!vue.derive?.sautPossible && <p className="trv-discret">Ce vaisseau ne saute pas (p. 145).</p>}
                </div>
            )}
            {s && (
                <>
                    <div className={`trv-etape${s.etape !== 'astrogation' ? ' trv-faite' : ''}`} data-etape-astrogation>
                        <strong>1. Astrogation Facile (4+), MD −{s.parsecs}</strong> <span className="trv-discret">(1D × 10 min, ÉDU, p. 153)</span>
                        {s.etape === 'astrogation' ? (
                            <div className="trv-ligne">
                                Effet obtenu <input type="number" aria-label="Effet de l’Astrogation" value={effetA} onChange={e => setEffetA(e.target.value)} />
                                <button type="button" disabled={effetA.trim() === ''} onClick={() => void envoyer('effet-astrogation', { effet: entier(effetA) }).then(ok => ok && setEffetA(''))}>Valider</button>
                                {s.essais > 0 && <span className="trv-alerte">Ratée : saut à replanifier ({s.essais} essai{s.essais > 1 ? 's' : ''}).</span>}
                            </div>
                        ) : <div className="trv-discret">Effet {signe(s.effetAstrogation ?? 0)}</div>}
                    </div>
                    <div className={`trv-etape${s.etape === 'en-saut' ? ' trv-faite' : ''}`} data-etape-ingenieur>
                        <strong>2. Ingénieur (Propulseur-S) Facile (4+), MD {signe(vue.derive?.ingenieur?.md ?? 0)}</strong>
                        {vue.derive?.ingenieur && vue.derive.ingenieur.lignes.length > 0 && (
                            <div className="trv-discret">{vue.derive.ingenieur.lignes.map(l => `${signe(l.md)} ${l.raison}`).join(' ; ')}</div>
                        )}
                        {s.etape === 'ingenieur' && (
                            <div className="trv-ligne">
                                Effet <input type="number" aria-label="Effet de l’Ingénieur" value={effetI} onChange={e => setEffetI(e.target.value)} />
                                <button type="button" disabled={effetI.trim() === ''} onClick={() => void envoyer('effet-ingenieur', { effet: entier(effetI) }).then(ok => ok && setEffetI(''))}>Valider</button>
                            </div>
                        )}
                    </div>
                    <p className="trv-rappel">Ressources requises : <span className="trv-valeur">{carburantDuSaut(v.tonnage, s.parsecs)} t de carburant, Énergie {energie.total} sur {v.energie}</span>
                        {s.obscuration ? ' — obscuration-S nécessaire (p. 153)' : ''}</p>
                    {s.issue && (
                        <div className="trv-statut" data-issue-du-saut>
                            <p>{s.issue}</p>
                            <button type="button" className="trv-principal" onClick={() => void envoyer('arrivee')}>Sortie de l’Espace-S</button>
                        </div>
                    )}
                    {s.etape !== 'en-saut' && <button type="button" onClick={() => void envoyer('annuler-saut')}>Annuler le saut</button>}
                </>
            )}
            <h4>Ravitailler</h4>
            <div className="trv-carte" data-ravitailler>
                <div className="trv-ligne">Tonnes <input type="number" aria-label="Tonnes de carburant" min={0} value={tonnes} onChange={e => setTonnes(e.target.value)} /></div>
                {([['astroport-raffine', 'Astroport, raffiné (500 Cr/t)'], ['astroport-non-raffine', 'Astroport, non raffiné (100 Cr/t)'], ['ecopage', 'Écopage (géante gazeuse, Pilote 10+)']] as const).map(([cle, libelle]) => (
                    <label key={cle} style={{ display: 'block' }}><input type="radio" name="source-du-carburant" checked={source === cle} onChange={() => setSource(cle)} /> {libelle}</label>
                ))}
                <button type="button" onClick={() => void envoyer('ravitailler', { tonnes: Number(tonnes) || 0, source })}>Ravitailler</button>
            </div>
        </>
    );
}

function Periode({ vue, envoyer }: { vue: VueVaisseau; envoyer: (id: string, charge?: unknown) => Promise<boolean> }) {
    const d = vue.derive!.periode;
    const lignes: [string, number][] = [['Prêt', d.couts.pret], ['Support de vie', d.couts.supportDeVie], ['Carburant', d.couts.carburant],
        ['Maintenance', d.couts.maintenance], ['Salaires', d.couts.salaires]];
    return (
        <>
            <table data-periode>
                <tbody>
                    {lignes.map(([l, n]) => <tr key={l}><td>{l}</td><td className="trv-valeur">{fmt(n)} Cr</td></tr>)}
                    <tr className="trv-total"><td>Total</td><td className="trv-valeur">{fmt(d.total)} Cr</td></tr>
                </tbody>
            </table>
            <p className="trv-discret">Support de vie : {vue.vaisseau!.cabines} cabines, {d.aBord} personnes à bord, {vue.vaisseau!.cryoOccupees} cryocapsules occupées (p. 150).</p>
            <div className="trv-ligne">
                <button type="button" className="trv-principal" onClick={() => void envoyer('periode', { statut: 'payee' })}>Payée</button>
                <button type="button" onClick={() => void envoyer('periode', { statut: 'omise' })}>Omise</button>
                <span className="trv-mono">Périodes omises : {vue.maintenanceOmise}</span>
            </div>
            {vue.periodes.length > 0 && (
                <>
                    <h4>Périodes passées</h4>
                    <table data-periodes-passees>
                        <tbody>
                            {[...vue.periodes].reverse().slice(0, 12).map(p => (
                                <tr key={p.numero}><td>Période {p.numero}{p.incident ? <div className="trv-alerte">{p.incident}</div> : null}</td>
                                    <td className="trv-valeur">{fmt(p.total)} Cr — {p.statut === 'payee' ? 'payée' : 'omise'}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </>
            )}
            <h4>Journal</h4>
            <div className="trv-journal" data-journal-du-vaisseau>
                {vue.journal.length === 0 ? <p>—</p> : [...vue.journal].reverse().slice(0, 30).map((l, i) => <p key={i}>{l}</p>)}
            </div>
        </>
    );
}

/** **Le pupitre du meneur.** */
export function PupitreVaisseauTraveller({ vue, envoyerCommande }: Props) {
    const { erreur, envoyer } = useEnvoi(envoyerCommande);
    const [onglet, setOnglet] = useState<'vaisseau' | 'commerce' | 'combat' | 'atlas' | 'flotte'>(vue.flotte ? 'flotte' : vue.combat ? 'combat' : 'vaisseau');
    const v = vue.vaisseau;
    return (
        <section className="trv-vaisseau" data-pupitre-vaisseau-traveller>
            <div className="trv-tete">
                <h2>Vaisseau et sauts</h2>
                <div className="trv-onglets" role="tablist" aria-label="Pupitre du vaisseau">
                    <button type="button" role="tab" aria-selected={onglet === 'vaisseau'} onClick={() => setOnglet('vaisseau')}>Le vaisseau</button>
                    <button type="button" role="tab" aria-selected={onglet === 'commerce'} data-onglet-commerce onClick={() => setOnglet('commerce')}>Commerce</button>
                    <button type="button" role="tab" aria-selected={onglet === 'combat'} data-onglet-combat onClick={() => setOnglet('combat')}>Combat</button>
                    <button type="button" role="tab" aria-selected={onglet === 'atlas'} data-onglet-atlas onClick={() => setOnglet('atlas')}>Atlas</button>
                    <button type="button" role="tab" aria-selected={onglet === 'flotte'} data-onglet-flotte onClick={() => setOnglet('flotte')}>Flotte</button>
                </div>
            </div>
            {erreur && <p role="alert" className="trv-erreur">{erreur}</p>}
            {onglet === 'flotte' ? <FlotteTraveller vue={vue} envoyer={envoyer} /> : onglet === 'atlas' ? <AtlasTraveller vue={vue} envoyer={envoyer} /> : onglet === 'combat' ? <CombatSpatialTraveller vue={vue} envoyer={envoyer} /> : onglet === 'commerce' ? <CommerceTraveller vue={vue} envoyer={envoyer} /> : !v ? (
                <div className="trv-carte"><p>Aucun vaisseau. Choisis-en un du livre (p. 186-220) ou saisis le tien.</p><ChoixDuVaisseau envoyer={envoyer} /></div>
            ) : (
                <div className="trv-colonnes">
                    <div className="trv-colonne">
                        <h3>Le vaisseau</h3>
                        <div className="trv-carte">
                            <h2 data-nom-du-vaisseau>{v.nom}</h2>
                            <div className="trv-sous-titre">{modeleDe(v)}</div>
                            <ChoixDuVaisseau envoyer={envoyer} actuel={v.modele} />
                        </div>
                        <div className="trv-grille" data-valeurs-du-vaisseau>
                            <Corrigeable libelle="Coque" valeur={v.coque} max={v.coqueMax} champ="coque" envoyer={envoyer} />
                            <div><span>Blindage</span><span className="trv-valeur">{v.blindage}</span></div>
                            <div><span>Saut</span><span className="trv-valeur">{v.saut}{v.propulseurSHorsService ? <span className="trv-alerte"> hors service</span> : null}</span></div>
                            <div><span>Poussée</span><span className="trv-valeur">{v.poussee}/{v.pousseeMax}</span></div>
                            <div><span>Énergie</span><span className="trv-valeur">{v.energie}/{v.energieMax}</span></div>
                            <div><span>Carburant</span><span className="trv-valeur">{v.carburant}/{v.carburantMax} t <span className="trv-discret">(dont {v.carburantNonRaffine} non raffiné)</span></span></div>
                            <div><span>Cabines</span><span className="trv-valeur">{v.cabines}</span></div>
                            <Corrigeable libelle="Cryocapsules occupées" valeur={v.cryoOccupees} max={v.cryocapsules} champ="cryoOccupees" envoyer={envoyer} />
                            <Corrigeable libelle="Passagers" valeur={v.passagers} champ="passagers" envoyer={envoyer} />
                            <div><span>Soute</span><span className="trv-valeur">{v.cargaison} t</span></div>
                        </div>
                        {v.propulseurSHorsService && (
                            <div className="trv-ligne"><button type="button" onClick={() => void envoyer('modifier-vaisseau', { propulseurSHorsService: false })}>Propulseur-S réparé</button></div>
                        )}
                        <Postes vue={vue} envoyer={envoyer} />
                    </div>
                    <div className="trv-colonne">
                        <h3>Le saut</h3>
                        <Saut vue={vue} envoyer={envoyer} />
                    </div>
                    <div className="trv-colonne">
                        <h3>Période de maintenance</h3>
                        <Periode vue={vue} envoyer={envoyer} />
                    </div>
                </div>
            )}
        </section>
    );
}

function Jauge({ libelle, valeur, max, suffixe = '', ambre = false }: { libelle: string; valeur: number; max: number; suffixe?: string; ambre?: boolean }) {
    const part = max > 0 ? Math.max(0, Math.min(100, (valeur / max) * 100)) : 0;
    return (
        <div className="trv-jauge" data-jauge={libelle}>
            <div className="trv-jauge-tete"><span>{libelle}</span><span className="trv-valeur">{valeur} / {max}{suffixe}</span></div>
            <div className={`trv-jauge-barre${ambre ? ' trv-ambre' : ''}`}><span style={{ width: `${part}%` }} /></div>
        </div>
    );
}

/** **La vue de l'équipage**, sur les tablettes : lecture seule. */
export function VueEquipageVaisseauTraveller({ vue }: { vue: VueVaisseau }) {
    const v = vue.vaisseau;
    if (!v) return <section className="trv-vaisseau trv-equipage"><p>Le meneur n’a pas encore choisi le vaisseau.</p></section>;
    const s = vue.saut;
    const derniere = vue.periodes.at(-1);
    return (
        <section className="trv-vaisseau trv-equipage" data-vue-equipage-vaisseau>
            <div className="trv-carte">
                <h2>{v.nom}</h2>
                <div className="trv-sous-titre">{modeleDe(v)}</div>
            </div>
            <CombatEquipage vue={vue} />
            <FlotteEquipage vue={vue} />
            {s && <div className="trv-bandeau" data-saut-en-cours>{s.etape === 'en-saut' && s.issue ? s.issue : `Saut de ${s.parsecs} parsec${s.parsecs > 1 ? 's' : ''} en préparation`}</div>}
            <h3>Le vaisseau</h3>
            <Jauge libelle="Coque" valeur={v.coque} max={v.coqueMax} />
            <Jauge libelle="Carburant" valeur={v.carburant} max={v.carburantMax} suffixe=" t" ambre />
            <Jauge libelle="Énergie" valeur={v.energie} max={v.energieMax} />
            <Jauge libelle="Poussée" valeur={v.poussee} max={v.pousseeMax} />
            {v.propulseurSHorsService && <p className="trv-alerte">Propulseur-S hors service.</p>}
            <h3>Postes</h3>
            <table>
                <tbody>{v.postes.length === 0 ? <tr><td>—</td></tr> : v.postes.map(p => <tr key={p.id}><td><strong>{p.role}</strong></td><td>{p.nom}</td></tr>)}</tbody>
            </table>
            {derniere && <p className="trv-carte trv-mono" data-derniere-periode>Période {derniere.numero} {derniere.statut === 'payee' ? 'payée' : 'omise'} : {fmt(derniere.total)} Cr</p>}
            <CommerceEquipage vue={vue} />
            <AtlasEquipage vue={vue} />
        </section>
    );
}
