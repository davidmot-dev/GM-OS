from pathlib import Path
r=Path(__file__).resolve().parent
s=(r/'tourner.spec.ts').read_text(encoding='utf-8')
s=s.replace("const plan=j('plan.json')", "const plan=j('plan-montage.json')")
s=s.replace('textes-r2/lecture.json','textes-r3/lecture.json')
s=s.replace("(rapide?'repetition-r1':'prises-r1')", "(rapide?'repetition-reproduction-r1':'prises-reproduction-r1')")
s=s.replace("if(!await f.getByRole('heading',{name:'Modules du jeu',exact:true}).isVisible())await clic(b('Modules du jeu'));", "await expect(f.getByRole('heading',{name:'Modules du jeu',exact:true})).toBeVisible({timeout:30000});")
ancien="for(const s of plan.sequences){await film.sequence(s.id,actions[s.id]);await photo(s.id);console.log('[NOC] '+s.id+' vérifié');}"
nouveau="""for(const s of plan.sequences){
   await film.sequence(s.id,actions[s.id]);await photo(s.id);
   fs.writeFileSync(path.join(sortie,'prises-checkpoint.json'),JSON.stringify({schemaVersion:2,mode:'texte',planSha256:film.lecture.planSha256,lectureSha256:film.lectureSha256,modeRapide:rapide,calageVerifie:false,decalageMs:null,sequences:film.prises},null,2)+'\\n');
   console.log('[NOC] '+s.id+' vérifié');
  }"""
assert ancien in s
s=s.replace(ancien,nouveau)
(r/'tourner-reproductible.spec.ts').write_text(s,encoding='utf-8')
(r/'playwright-reproduction.config.mts').write_text("import {defineConfig} from '@playwright/test';\nexport default defineConfig({testDir:'.',testMatch:'tourner-reproductible.spec.ts',workers:1,reporter:'list',outputDir:'resultats-reproduction',use:{trace:'retain-on-failure'}});\n",encoding='utf-8')
