import { useId, useState, type ReactNode } from 'react';
import type { CommandeDeModule } from '../protocole';
import type { Ecriture, Reflet } from '../../../../outils/pendragon/modules/commun';
import { label, valeurLisible } from './champsPendragon';
export type Transmettre = (c: CommandeDeModule) => Promise<void>;
export type Champ = { nom: string; libelle: string; type?: 'number' | 'checkbox' | 'textarea'; valeur?: string | number | boolean; min?: number; max?: number; pas?: number; facultatif?: boolean; options?: readonly (readonly [string, string])[] };
export function Formulaire({ titre, champs = [], bouton = 'Enregistrer', soumettre, enfants }: { titre: string; champs?: Champ[]; bouton?: string; soumettre: (f: FormData) => Promise<void>; enfants?: ReactNode }) {
    const id = useId(), [erreur, setErreur] = useState(''), [occupe, setOccupe] = useState(false);
    return <form className="pdr-form" aria-label={titre} onSubmit={async e => {
        e.preventDefault(); if (occupe) return;
        const form = e.currentTarget, donnees = new FormData(form); setOccupe(true); setErreur('');
        try { await soumettre(donnees); } catch (e) { setErreur(e instanceof Error ? e.message : String(e)); } finally { setOccupe(false); }
    }}><h3>{titre}</h3><fieldset disabled={occupe}><div className="pdr-champs">{champs.map(c => {
        const props = { name: c.nom, id: `${id}-${c.nom}`, required: !c.facultatif && c.type !== 'checkbox', defaultValue: c.type === 'checkbox' ? undefined : String(c.valeur ?? ''), min: c.min, max: c.max, step: c.pas ?? 1 };
        return <label key={c.nom} htmlFor={props.id} className={c.type === 'checkbox' ? 'pdr-case' : ''}>
            {c.type !== 'checkbox' && <span>{c.libelle}</span>}
            {c.options ? <select {...props}>{c.facultatif && <option value="">Aucun / à choisir</option>}{c.options.map(([v, lib]) => <option value={v} key={v}>{lib}</option>)}</select>
                : c.type === 'textarea' ? <textarea {...props} maxLength={4000} rows={3} />
                    : <input {...props} type={c.type ?? 'text'} maxLength={c.type ? undefined : 200} defaultChecked={c.type === 'checkbox' ? !!c.valeur : undefined} />}
            {c.type === 'checkbox' && <span>{c.libelle}</span>}
        </label>;
    })}</div>{enfants}<button type="submit">{occupe ? 'Enregistrement…' : bouton}</button></fieldset>{erreur && <p role="alert" className="pdr-erreur">{erreur}</p>}</form>;
}
export function Rubrique({ titre, children }: { titre: string; children: ReactNode }) { return <section className="pdr-rubrique"><h3>{titre}</h3>{children}</section>; }
export function Differences({ avant, apres, reflet }: { avant: Record<string, unknown>; apres: Record<string, unknown>; reflet?: Reflet }) {
    return Object.keys(apres).length ? <dl className="pdr-differences">{Object.entries(apres).map(([k, v]) => <div key={k}><dt>{k.startsWith('__') ? k === '__inspirationPendragon' ? 'Inspiration' : k === '__honneurPendragon' ? 'Honneur effectif' : 'Passions' : label(reflet, k)}</dt><dd><span>{valeurLisible(avant[k])}</span> <b aria-label="devient">→</b> <strong>{valeurLisible(v)}</strong></dd></div>)}</dl> : <p>Aucune valeur de fiche modifiée.</p>;
}
export function Bilan({ w, reflet, confirmer, surLePoste }: { w: Ecriture | null; reflet?: Reflet; confirmer?: (annuler: boolean) => Promise<void>; surLePoste: boolean }) {
    const [occupe, bloquer] = useState(false), [erreur, signaler] = useState('');
    const executer = async (annuler: boolean) => { if (!confirmer || occupe) return; bloquer(true); signaler(''); try { await confirmer(annuler); } catch (e) { signaler(e instanceof Error ? e.message : String(e)); } finally { bloquer(false); } };
    return <Rubrique titre="Bilan à examiner">{w ? <><p>{w.motif}</p><Differences avant={w.avant} apres={w.apres} reflet={reflet} />
        <p className="pdr-source">Résultat conservé. Confirmer l’écriture après examen des changements.</p>
        <button disabled={!surLePoste || !confirmer || occupe} onClick={() => void executer(false)}>Appliquer à la fiche</button>
        <button className="pdr-secondaire" disabled={!surLePoste || !confirmer || occupe} onClick={() => void executer(true)}>Annuler l’écriture</button>
        {!surLePoste && <p>Cette confirmation se fait au poste MJ.</p>}{erreur && <p role="alert" className="pdr-erreur">{erreur}</p>}</> : <p>Les décisions et les dés sont conservés dans le registre. Aucun bilan en attente sur une fiche.</p>}</Rubrique>;
}
export function CadrePendragon({ titre, sousTitre, personnages, actif, choisir, gauche, centre, droite, bas, role }: { titre: string; sousTitre: string; personnages: { id: string; nom: string }[]; actif: string; choisir: (id: string) => void; gauche?: ReactNode; centre: ReactNode; droite?: ReactNode; bas?: ReactNode; role: 'mj' | 'joueur' }) {
    return <div className="pdr-module" data-pendragon-module><header className="pdr-entete"><div><p className="pdr-surtitre">Pendragon · Les chroniques de la Table ronde</p><h2>{titre}</h2><p>{sousTitre}</p></div><span className="pdr-sceau" aria-label={role === 'mj' ? 'Registre du meneur' : 'Dossier du chevalier'}>✥</span></header>
        <div className="pdr-colonnes"><aside className="pdr-gauche"><Rubrique titre="Chevaliers">{personnages.length ? <nav aria-label="Choisir un chevalier">{personnages.map(p => <button key={p.id} className={`pdr-chevalier ${p.id === actif ? 'pdr-actif' : ''}`} aria-pressed={p.id === actif} onClick={() => choisir(p.id)}><span aria-hidden="true">♜</span> {p.nom}</button>)}</nav> : <p>Aucun chevalier dans cette campagne.</p>}</Rubrique>{gauche}</aside><main className="pdr-centre">{centre}</main><aside className="pdr-droite">{droite}</aside></div>{bas && <footer className="pdr-bas">{bas}</footer>}</div>;
}
