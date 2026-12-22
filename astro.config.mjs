import {defineConfig} from 'astro/config';
const variant=process.env.PRESENTATION_VARIANT||'moreira';
if(!['moreira','colleague'].includes(variant))throw Error('Invalid PRESENTATION_VARIANT');
export default defineConfig({site:variant==='colleague'?'https://colegainmo.pages.dev':'https://jacquelinemoreirainmobiliaria.github.io',output:'static'});
