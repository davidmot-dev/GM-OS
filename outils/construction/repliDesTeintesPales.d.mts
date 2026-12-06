import type { PluginCreator } from 'postcss';

/** Au-delà de ce pourcentage, un fond garde son repli plein. */
export declare const SEUIL_DES_TEINTES_PALES: number;
declare const repliDesTeintesPales: PluginCreator<{ seuil?: number }>;
export default repliDesTeintesPales;
