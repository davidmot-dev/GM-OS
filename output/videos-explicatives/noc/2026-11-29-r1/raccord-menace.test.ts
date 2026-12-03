import {afterEach,describe,expect,it,vi} from 'vitest';
import AdmZip from 'adm-zip';
import {lireCabaleNative} from '../../../../src/modules/modulesDuJeu/sourcesNoc/raccordNatifDesSourcesNoc';
import {useSessionOSStore} from '../../../../src/modules/session/useSessionOSStore';
import {useRessourcesDeTableStore} from '../../../../src/modules/table/useRessourcesDeTableStore';
vi.stubGlobal('Uint8Array',Object.getPrototypeOf(Buffer.prototype).constructor);
const archive=JSON.parse(new AdmZip('Export Dirvers/corriges/NOC-2.4.0.gmos-driver').readAsText('state.json'));
const reservesInitiales=useRessourcesDeTableStore.getState().reserves;
afterEach(()=>{vi.restoreAllMocks();useRessourcesDeTableStore.setState({reserves:reservesInitiales});});
function banc(pilote=structuredClone(archive.gameDriver),reserves:Record<string,number>={Menace:2}){
 const ancien=useSessionOSStore.getState();
 vi.spyOn(useSessionOSStore,'getState').mockReturnValue({...ancien,activeCampaignId:'recette',campaigns:[{id:'recette',name:'NOC',system:pilote.id,activeLocationIds:[],groupe:{sheetData:{'identity.name':'Cabale de test'},donneesModifieesLe:0}}],getActiveDriver:()=>pilote});
 useRessourcesDeTableStore.setState({reserves:{recette:reserves}});
 return pilote;
}
describe('raccord NOC à la réserve déclarée par le pilote exporté',()=>{
 it('relie la Cabale du pilote 2.4.0 à Menace et lit sa valeur courante',()=>{
  banc();const native=lireCabaleNative();expect(native).not.toBeNull();expect(native?.reflet.menace).toBe(2);expect(native?.reflet.nom).toBe('Cabale de test');
 });
 it('suit la destination du débordement du Fiel plutôt qu’un nom codé en dur',()=>{
  const p=structuredClone(archive.gameDriver);p.ressourcesDeTable.find((r:any)=>r.id==='Fiel').debordement.vers='adversite';p.ressourcesDeTable.find((r:any)=>r.id==='Menace').id='adversite';
  banc(p,{adversite:4,menace:9,Menace:8});expect(lireCabaleNative()?.reflet.menace).toBe(4);
 });
 it('refuse une destination absente, sans inventer une Menace à zéro',()=>{
  const p=structuredClone(archive.gameDriver);p.ressourcesDeTable=p.ressourcesDeTable.filter((r:any)=>r.id!=='Menace');banc(p);expect(lireCabaleNative()).toBeNull();
 });
});
