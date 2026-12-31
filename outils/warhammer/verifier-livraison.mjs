import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {chromium} from '@playwright/test';
const out=path.resolve('output/gmos-studio/warhammer/creation-20261231'),file=path.resolve('docs/fiches/Warhammer/warhammer-v4-fiche-pj-interactive.html');
for(const[script,args,name]of[['theme-valider.mjs',['warhammer'],'theme-validation'],['fiche-valider.mjs',['Warhammer'],'fiche-validation']]){
 const json=execFileSync(process.execPath,[`scripts/${script}`,...args,'--json'],{encoding:'utf8'});
 fs.writeFileSync(path.join(out,name+'.json'),json);
 fs.writeFileSync(path.join(out,name+'.md'),execFileSync(process.execPath,[`scripts/${script}`,...args],{encoding:'utf8'}));
 const parsed=JSON.parse(json),reports=Array.isArray(parsed)?parsed:[parsed];assert(reports.every(r=>r.accepte));
}
const browser=await chromium.launch({channel:'msedge',headless:true});
const errors=[],requests=[];
try{
 const context=await browser.newContext({viewport:{width:1440,height:1120},acceptDownloads:true});
 await context.setOffline(true);
 await context.route(/^https?:/,route=>{requests.push(route.request().url());route.abort();});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 const field=k=>page.locator(`[data-key="${k}"]`);
 const pause=()=>page.waitForTimeout(250);
 const zoom=async n=>{await page.locator('#zoom').fill(String(n));await page.locator('#zoom').dispatchEvent('change');};
 const download=async()=>{const[d]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);return JSON.parse(fs.readFileSync(await d.path(),'utf8'));};
 const upload=async doc=>{await page.locator('#file').setInputFiles({name:'fiche.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await pause();};
 await page.goto(pathToFileURL(file).href);await field('identity.name').waitFor();
 const manifest=await page.evaluate(()=>JSON.parse(document.getElementById('character-sheet-template').textContent));
 assert.equal(manifest.template.id,'warhammer-v4-fr');assert.equal(manifest.template.pages.length,2);
 assert.equal(await page.locator('.wh-field').count(),393);
 assert((await page.locator('.wh-field').evaluateAll(els=>els.map(e=>e.value))).every(v=>v===''));
 for(const[n,p]of manifest.template.pages.entries())assert.deepEqual(Buffer.from(p.backgroundData.split(',')[1],'base64'),fs.readFileSync(path.join(out,`fiche-pj-fond-${n+1}.webp`)));
 await zoom(100);await page.locator('#zones').click();
 for(let n=0;n<2;n++){
  await page.selectOption('#page',String(n));
  await page.locator('.page-wrap:visible').screenshot({path:path.join(out,`fiche-page-${n+1}-zones.png`)});
 }
 await page.locator('#zones').click();await page.selectOption('#page','0');
 await field('identity.name').fill('Adelheid Test');await field('attributes.weapon_skill.current').fill('43');
 await field('skills.advanced.0.name').fill('Langue (classique)');await field('skills.advanced.0.total').fill('41');
 await field('talents.0.name').fill('Dur à cuire');await field('group.members').fill('Personnages fictifs de contrôle');
 await page.selectOption('#page','1');await field('protection.head').fill('2');
 await field('weapons.0.name').fill('Épée');await field('weapons.0.qualities').fill('Précise');
 await field('spells.7.name').fill('Dernière ligne');await field('tracks.sin').fill('1');await pause();
 const copy=await download();assert.equal(copy.sheet,'warhammer-v4-fr');assert.equal(copy.data['weapons.0.qualities'],'Précise');
 await page.reload();await field('identity.name').waitFor();assert.equal(await field('identity.name').inputValue(),'Adelheid Test');
 await page.selectOption('#page','1');assert.equal(await field('protection.head').inputValue(),'2');
 assert.equal(await field('spells.7.name').inputValue(),'Dernière ligne');
 page.once('dialog',d=>d.dismiss());await page.locator('#reset').click();assert.equal(await field('weapons.0.name').inputValue(),'Épée');
 page.once('dialog',d=>d.accept());await page.locator('#reset').click();assert.equal(await field('weapons.0.name').inputValue(),'');
 await upload(copy);assert.equal(await field('weapons.0.name').inputValue(),'Épée');
 await upload({...copy,sheet:'autre-modele'});assert.match(await page.locator('#status').innerText(),/Import refusé/);assert.equal(await field('weapons.0.name').inputValue(),'Épée');
 await upload({...copy,data:{...copy.data,'weapons.0.encumbrance':'faux'}});assert.match(await page.locator('#status').innerText(),/Import refusé/);assert.equal(await field('weapons.0.name').inputValue(),'Épée');
 for(const n of [20,400]){await zoom(n);assert.equal(Number(await page.locator('#zoom').inputValue()),n);}
 await page.keyboard.press('Control+0');assert(Number(await page.locator('#zoom').inputValue())>=20);
 const before=Number(await page.locator('#zoom').inputValue());await page.keyboard.press('Control++');assert.equal(Number(await page.locator('#zoom').inputValue()),Math.min(400,before+10));
 await zoom(100);
 // Toutes les clés : saisie et aller-retour JSON, avec valeurs courtes pour le contrôle visuel.
 const allValues=Object.fromEntries(manifest.template.pages.flatMap(p=>p.fields).map(f=>[f.key,f.type==='number'?2:'Ex.']));
 page.once('dialog',d=>d.accept());await upload({...copy,data:allValues});
 for(let n=0;n<2;n++){await page.selectOption('#page',String(n));await page.locator('.page-wrap:visible').screenshot({path:path.join(out,`fiche-page-${n+1}-remplie.png`)});}
 const full=await download();assert.deepEqual(full.data,allValues);
 await page.emulateMedia({media:'print'});
 assert.equal(await page.locator('.page-wrap').evaluateAll(els=>els.filter(e=>getComputedStyle(e).display!=='none').length),2);
 await page.pdf({path:path.join(out,'fiche-impression-controle.pdf'),preferCSSPageSize:true,printBackground:true});
 await page.emulateMedia({media:'screen'});
 const mobile=await browser.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true});await mobile.setOffline(true);
 const tablet=await mobile.newPage();tablet.on('pageerror',e=>errors.push(e.message));
 await tablet.goto(pathToFileURL(file).href);await tablet.locator('[data-key="identity.name"]').fill('Essai tablette');await tablet.locator('#next').tap();
 await tablet.locator('[data-key="protection.head"]').fill('3');await tablet.screenshot({path:path.join(out,'fiche-tablette.png')});
 assert.equal(await tablet.locator('[data-key="protection.head"]').inputValue(),'3');await mobile.close();
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
 fs.writeFileSync(path.join(out,'fiche-recette.json'),JSON.stringify({pages:2,fields:393,keys:393,offline:true,allFieldsRoundTrip:true,reload:true,importExport:true,badImportPreservesData:true,resetCancelAndConfirm:true,zoom20to400:true,keyboardZoom:true,touchTablet:true,printAllPages:true,errors,requests,integration:'Non installé dans le moteur, correspondance à établir après livraison.'},null,2));
 await context.close();
 // Aperçu du thème et de la bannière : maquette locale, pas une capture de GM-OS.
 const dir=path.resolve('docs/systems/warhammer/theme'),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
 const css=read('theme.css').replace(/url\('([^']+)'\)/g,(_,f)=>`url('data:image/svg+xml;base64,${Buffer.from(read(f)).toString('base64')}')`);
 const svg=(f,cls)=>read(f).replace('<svg ',`<svg class="${cls}" `);
 const icons=Object.entries(JSON.parse(read('icones.json'))).map(([name,f])=>`<div class="icon">${svg(f,'icon-svg')} ${name}</div>`).join('');
 const banner='data:image/webp;base64,'+fs.readFileSync('docs/systems/warhammer/Warhammer Band.webp').toString('base64');
 const html=`<!doctype html><html lang="fr" data-theme="warhammer"><meta charset="utf-8"><title>Warhammer — aperçu des ressources GM-OS Studio</title><style>${css}
 *{box-sizing:border-box}body{margin:0;background:var(--rpg-bg);color:var(--rpg-text);font:16px Georgia,serif}aside{position:absolute;width:205px;inset:0 auto 0 0;background:var(--rpg-frame-bg);color:var(--rpg-frame-text);padding:30px 22px}aside small{color:var(--rpg-frame-accent)}aside h1{font-size:23px;margin:18px 0 50px}aside nav{line-height:3}main{margin-left:205px;padding:32px}.over{letter-spacing:.12em;font:12px Arial;color:var(--rpg-muted)}h2{font-size:34px;text-transform:uppercase;letter-spacing:.035em;margin:18px 0}h3{font-size:23px;margin:0 0 16px}.row{display:grid;grid-template-columns:1.2fr 1fr;gap:24px}.panel{position:relative;background:var(--rpg-surface);border:1px solid var(--rpg-border);border-radius:3px;padding:28px;box-shadow:var(--rpg-elevation-1)}.panel::before{content:'';position:absolute;inset:0;background-image:var(--rpg-texture-panel);opacity:var(--rpg-texture-opacity);pointer-events:none}.corner{position:absolute;left:0;top:0;width:28px;height:28px;color:var(--rpg-accent)}.sep{display:block;width:240px;height:16px;color:var(--rpg-accent);margin:18px auto}.wm{position:absolute;right:15%;bottom:15px;width:40%;height:100px;opacity:.15;color:var(--rpg-accent)}p{line-height:1.5}.muted{color:var(--rpg-muted)}button{background:var(--rpg-accent);color:var(--rpg-accent-contrast);border:0;border-radius:2px;padding:12px 18px;font:14px Georgia}.states{display:flex;gap:14px;font:13px Arial}.icons{display:grid;grid-template-columns:repeat(5,1fr);gap:20px;margin-top:22px}.icon{font:12px Arial;display:flex;align-items:center;gap:9px}.icon-svg{width:16px;height:16px;flex-shrink:0}.header-demo{height:54px;background:center/cover url('${banner}');color:white;display:flex;align-items:center;justify-content:space-between;padding:0 16px;margin:22px 0}.header-demo b{font:22px Georgia;text-shadow:0 1px 3px black}.header-demo button{font:12px Arial;padding:7px;background:#282c29;color:#eee5cf}.foot{font:12px/1.5 Arial;color:var(--rpg-muted);margin-top:20px}.narrow{width:680px}</style><body><aside><small>GM-OS STUDIO</small><h1>WARHAMMER<br>FANTASY</h1><nav>Campagne<br>Journal<br>Personnages<br>Combat<br>Archives</nav></aside><main><div class="over">APERÇU LOCAL DES FICHIERS — MAQUETTE</div><h2>Sur les routes du Reikland</h2><p class="muted">Parchemin, encre sombre, acier bleui et laiton patiné. Des ornements gravés, sans lueur artificielle.</p><div class="header-demo"><b>Warhammer</b><div><button>Scène</button> <button>Options</button></div></div><div class="row"><section class="panel">${svg('ornements/coin.svg','corner')}<h3>Le registre de voyage</h3><p>Une route détrempée. Un reçu trop cher.<br>Au loin, les toits d’une ville sous la brume.</p>${svg('ornements/separateur.svg','sep')}<button>Préparer la séance</button></section><section class="panel">${svg('ornements/coin.svg','corner')}<h3>Repères de lecture</h3><p class="muted">Le papier reste clair ; les valeurs et les annotations gardent leur contraste.</p><div class="states"><span style="color:var(--rpg-success)">Réussite</span><span style="color:var(--rpg-danger)">Danger</span><span style="color:var(--rpg-warning)">Alerte</span><span style="color:var(--rpg-info)">Information</span></div>${svg('ornements/fond.svg','wm')}</section></div><section class="panel" style="margin-top:24px"><div class="over">QUINZE ICÔNES ORIGINALES · À 16 PX</div><div class="icons">${icons}</div></section><p class="foot">Maquette des ressources : ce n’est pas une capture de GM-OS. Georgia et Times New Roman sont des approximations système.<br>Bannière recadrée et agrandie de 10,5 % avec l’accord de David, 2 400 × 600 px.</p></main></body></html>`;
 fs.writeFileSync(path.join(out,'apercu-ressources.html'),html);
 const preview=await browser.newPage({viewport:{width:1440,height:1000}});await preview.setOfflineMode?.(true);await preview.setContent(html);
 await preview.addStyleTag({content:'aside h1{font-size:20px}'});
 await preview.screenshot({path:path.join(out,'theme-apercu.png'),fullPage:true});
 await preview.locator('.header-demo').screenshot({path:path.join(out,'banniere-entete-54px.png')});
 await preview.locator('.header-demo').evaluate(e=>e.style.width='680px');await preview.locator('.header-demo').screenshot({path:path.join(out,'banniere-entete-etroit.png')});
 console.log('Fiche : recette hors ligne conforme ; aperçus du thème et des en-têtes créés.');
}finally{await browser.close();}
