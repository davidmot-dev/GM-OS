import React from 'react';
import AdmZip from 'adm-zip';
import {describe,it,expect,vi,afterEach} from 'vitest';
import {render,screen,fireEvent,cleanup} from '@testing-library/react';
const consigner=vi.fn();
vi.mock('../../src/modules/journal/consignerLeJet',()=>({consignerLeJet:(...a:unknown[])=>consigner(...a)}));
import PanneauDeJet from '../../src/modules/session/components/fields/PanneauDeJet';
import {DiceEngine} from '../../src/modules/dice/DiceEngine';
const s=JSON.parse(new AdmZip('output/campagnes-tests/arkeos/v2.1.0/01-Arkeos-La-Boussole-des-marees.gmos').readAsText('state.json')),d=s.requiredDriverData[0],t=s.requiredTemplateData[0],b=s.players.flatMap(p=>p.characters).find(p=>p.name==='[RECETTE] BLESSE');
afterEach(()=>{cleanup();vi.restoreAllMocks();consigner.mockClear();});
describe('Arkeos — limites réelles du panneau',()=>{
 it.each([[6,2,5],[0,0,1]])('LIM-01 — refuser la mise indisponible : Audace %s, immobilisée %s, mise %s',(audace,immobilisee,mise)=>{vi.spyOn(DiceEngine,'roll').mockReturnValue(3);render(<PanneauDeJet descripteur={d.jet} dice={d.dice} template={t} valeurs={{...b.sheetData,audace,audace_immobilisee:immobilisee}} ecrireSurLaFiche={vi.fn()} />);fireEvent.change(screen.getAllByRole('combobox')[0],{target:{value:'trait_action'}});fireEvent.change(screen.getByLabelText("Mise d'Audace"),{target:{value:String(mise)}});fireEvent.click(screen.getByRole('button',{name:/^Miser$/}));expect(consigner,'Aucune résolution ne devrait être consignée quand la mise dépasse le disponible').not.toHaveBeenCalled();});
});
