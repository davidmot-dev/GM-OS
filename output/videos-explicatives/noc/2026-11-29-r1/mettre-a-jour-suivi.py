from pathlib import Path
r=Path(__file__).resolve().parent
registre=Path('documentation/Planning/2026-08-23-chantiers-gares.md')
s=registre.read_text(encoding='utf-8-sig')
a=s.index('### 294 · NOC — vidéo explicative des quatre modules')
b=s.index("## La vue d'un coup d'œil",a)
s=s[:a]+(r/'suivi-livraison.md').read_text(encoding='utf-8')+'\n'+s[b:]
lignes=s.splitlines()
for i,l in enumerate(lignes):
    if l.startswith('| 230 | **NOC — vidéo des quatre modules**'):
        lignes[i]='| 230 | **NOC — vidéo des quatre modules** | § 294 ; livrée le 30/11, 19 min 08 s, 28 séquences/56 cartes, six chapitres ; raccord Menace corrigé, 19 tests/types/lint/build réussis | Regarder le MP4 et reprendre la notice pour les gestes | Visionnage humain continu et vrai Hub distincts, non exécutés |'
registre.write_text('\n'.join(lignes)+'\n',encoding='utf-8')
synthese=Path('documentation/Planning/2026-10-20-ameliorations-tous-les-pilotes.md')
lignes=synthese.read_text(encoding='utf-8-sig').splitlines()
for i,l in enumerate(lignes):
    if l.startswith('| [NOC](#noc)') and 'Vidéo des quatre modules livrée le 30/11' not in l:
        cellules=l.split('|')
        cellules[3]+=' **Vidéo des quatre modules livrée le 30/11 (19 min 08 s), raccord Menace corrigé ; § 294.** '
        lignes[i]='|'.join(cellules)
synthese.write_text('\n'.join(lignes)+'\n',encoding='utf-8')
