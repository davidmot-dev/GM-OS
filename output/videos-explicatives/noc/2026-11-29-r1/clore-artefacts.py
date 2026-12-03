from pathlib import Path
import json, hashlib
r=Path(__file__).resolve().parent
p=r/'journal-tournage.json';j=json.loads(p.read_text(encoding='utf-8'))
j['priseNormale']='Achevée : 27 séquences originales et reprise du dernier contrôle'
j['livraison']='livraison/NOC-Les-quatre-modules.mp4'
j['dureeSecondes']=1148.12;j['statut']='Livré, sans commit ni publication externe'
p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
p=r/'controle-preparation.json';j=json.loads(p.read_text(encoding='utf-8'))
j['autorisation']='Lancement et fermeture confirmés par David le 30/11/2026'
j['tournage']=True;j['film']='livraison/NOC-Les-quatre-modules.mp4';j['controleFinal']='controle-final.json'
p.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
inventaire=json.loads((r/'livraison/inventaire-sha256.json').read_text(encoding='utf-8'))
for f in inventaire:
    p=r/'livraison'/f['nom']
    assert p.stat().st_size==f['octets']
    assert hashlib.sha256(p.read_bytes()).hexdigest()==f['sha256'],f['nom']
print(json.dumps({'fichiersVerifies':len(inventaire)+1,'video':'livraison/NOC-Les-quatre-modules.mp4','octets':(r/'livraison/NOC-Les-quatre-modules.mp4').stat().st_size}))
