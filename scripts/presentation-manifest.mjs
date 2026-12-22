import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parseDocument} from 'yaml';
export const canonical = value => JSON.stringify(sort(value));
function sort(v){return Array.isArray(v)?v.map(sort):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,sort(v[k])])):v;}
export const digest = value => createHash('sha256').update(canonical(value)).digest('hex');
const variant=process.env.PRESENTATION_VARIANT||'moreira';
if(!['moreira','colleague'].includes(variant))throw Error('Invalid variant');
const commit=process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA||execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^[a-f0-9]{40}$/.test(commit))throw Error('Invalid source commit');
const properties=[];
for(const f of readdirSync('src/data/properties').filter(f=>f.endsWith('.yaml')).sort()){
 const doc=parseDocument(readFileSync('src/data/properties/'+f,'utf8'),{uniqueKeys:true,strict:true});if(doc.errors.length||doc.warnings.length)throw Error('Invalid property');
 const value=doc.toJS({maxAliasCount:0});if(value.slug!==f.slice(0,-5))throw Error('Slug mismatch');
 properties.push({slug:value.slug,contentHash:digest(value)});
}
mkdirSync('public',{recursive:true});
writeFileSync('public/presentation-manifest.json',JSON.stringify({version:1,variant,commit,properties})+'\n');
