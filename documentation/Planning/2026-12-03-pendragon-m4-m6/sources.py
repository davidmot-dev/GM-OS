from pathlib import Path
from pypdf import PdfReader

base = Path('C:/Users/david/OneDrive/Jeux de R\u00f4les/01. Pass\u00e9/3. Low Fantasy/Pendragon/Nouveau dossier')
sortie = Path(__file__).parent
lots = {
    'joueur': ('dcpdr02_livre_du_joueur_web_v1.pdf', [10, 11, 14, 15, 16, 21, 22, 40, 41, 43, 52, 54, 55, 57, 58, 59, 108, 110, 139, 140, 148, 149, 150, 151, 160, 162, 175, 180, 181, 182, 183, 184, 185, 186, 187]),
    'maitre': ('dcpdr03_livre_du_maitre_web_v1.pdf', list(range(29, 34)) + list(range(37, 45)) + list(range(50, 64))),
}
for cle, (fichier, pages) in lots.items():
    r = PdfReader(base / fichier)
    texte = '\n\n'.join(f'PAGE IMPRIMEE {p}\n' + r.pages[p + 3].extract_text() for p in pages)
    (sortie / f'{cle}-lecture.txt').write_text(texte, encoding='utf-8')
    print(cle, len(pages), 'pages lues, PDF = imprimee + 4', flush=True)
