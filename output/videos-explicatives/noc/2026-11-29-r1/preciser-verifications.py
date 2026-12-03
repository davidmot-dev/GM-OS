from pathlib import Path
r=Path(__file__).resolve().parent
p=Path('documentation/User Guides/54-Jeu-NOC.md');s=p.read_text(encoding='utf-8-sig')
replacements=[
("pas un essai Electron ou réseau. L’import dans GM-OS, le vrai Hub et l’essai de David restent à faire.","pas un essai Electron ou réseau. Le film du 30/11 complète ces contrôles par les gestes réels\net le rechargement du Bureau. Réimport par l’interface, vrai Hub et essai de David restent distincts."),
("hors ligne à 1440/1180/768/360 px. **À essayer dans GM-OS :** remplacement du pilote, écriture\npersistée sur une campagne, redémarrage, export/import `.gmos` et vrai Hub sur les tablettes.","hors ligne à 1440/1180/768/360 px. **Complément du 30/11 :** rattachement, Marqué, Faveur et\nécriture persistée sur la Cabale puis rechargement filmés dans Electron. **À essayer :** remplacement\ndu pilote par interface, redémarrage du processus, export/import `.gmos` et vrai Hub/tablettes."),
("**À essayer dans GM-OS :** import du pilote, vraie sauvegarde, redémarrage, export/import `.gmos`\net accès depuis les appareils du vrai Hub. Les captures hors ligne ne valent pas cet essai.","**Complément du 30/11 :** versions, image, transmissions/retrait et rechargement filmés sur le\nposte MJ avec sauvegarde réelle du module. **À essayer :** import du pilote par interface,\nredémarrage du processus, export/import `.gmos` et accès depuis les appareils du vrai Hub."),
("quatre largeurs. **À essayer par David :** import Electron, vraie persistance/redémarrage,\nexport/import `.gmos` et Hub/tablettes.","quatre largeurs. **Complément du 30/11 :** paiement natif de Progression, reçu, réalisation et\nrechargement filmés dans Electron. **À essayer par David :** réimport par interface, redémarrage\ndu processus, export/import `.gmos` et Hub/tablettes.")]
for ancien,nouveau in replacements:
    assert ancien in s,ancien
    s=s.replace(ancien,nouveau,1)
(r/'manuel-54-actualise.md').write_text(s,encoding='utf-8')
p=Path('documentation/Planning/2026-10-20-ameliorations-tous-les-pilotes.md');lignes=p.read_text(encoding='utf-8-sig').splitlines()
for i,l in enumerate(lignes):
    if l.startswith('| [NOC](#noc)'):
        l=l.replace('**Import Electron, vraie base/redémarrage, export/import réel et essai David non exécutés.**','**Réimport par interface, redémarrage du processus, export/import final et essai David non exécutés ; écritures et rechargement de fenêtre filmés le 30/11.**')
    if l.startswith('| 🟠 NOC-M2 |'):
        l=l.replace('**Import Electron, persistance réelle, réseau et essai David à faire**','**Écritures/rechargement filmés le 30/11 ; réimport par interface, redémarrage, réseau et essai David à faire**')
    if l.startswith('| 🟠 NOC-M3 |'):
        l=l.replace('**Import Electron, vraie sauvegarde/export/import et vrai Hub à essayer par David**','**Versions, sauvegarde et rechargement filmés le 30/11 ; réimport par interface, redémarrage/export/import et vrai Hub à essayer par David**')
    if l.startswith('| 🟠 NOC-M4 |'):
        l=l.replace('**Import Electron, vraie persistance/redémarrage, export/import réel, Hub et essai David non exécutés**','**Paiement/reçu et rechargement filmés le 30/11 ; réimport par interface, redémarrage du processus, export/import final, Hub et essai David non exécutés**')
    lignes[i]=l
(r/'synthese-actualisee.md').write_text('\n'.join(lignes)+'\n',encoding='utf-8')
