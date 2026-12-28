// Common editorial projection. Never mutates the persisted array or metadata.
export const FEATURE_CATEGORIES=[['','Sin clasificación'],['interior','Interior'],['exterior','Exterior'],['land','Terreno'],['buildings','Construcciones'],['services','Servicios'],['surroundings','Entorno y acceso']];
export function featureBlocks(property,grouped=property.presentation?.featureGrouping==='categories'){
 const features=property.features||[];if(!grouped)return features.length?[{title:'',items:[...features]}]:[];
 const map=new Map();for(const f of features){const category=FEATURE_CATEGORIES.find(([id])=>id&&id===f.category),key=category?.[0]||'';if(!map.has(key))map.set(key,{title:category?.[1]||'',items:[]});map.get(key).items.push(f);}return [...map.values()];
}
export function groupingPreview(property){return featureBlocks(property,true).map(b=>({title:b.title,labels:b.items.map(f=>f.label)}));}
export function applyCategorySuggestion(features,label,category){const matches=features.filter(f=>f.label===label);if(matches.length!==1||!FEATURE_CATEGORIES.some(([id])=>id===category))return false;if(category)matches[0].category=category;else delete matches[0].category;return true;}
