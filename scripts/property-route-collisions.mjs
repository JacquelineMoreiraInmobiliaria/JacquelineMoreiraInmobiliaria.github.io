import {existsSync} from 'node:fs';
import {resolve} from 'node:path';
export function assertNoStaticPropertyRoute(slug,root=process.cwd()){
 if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('invalid_slug');
 for(const path of [`src/pages/propiedades/${slug}.astro`,`src/pages/propiedades/${slug}/index.astro`,`public/propiedades/${slug}/index.html`])if(existsSync(resolve(root,path)))throw Error('slug_route_collision:'+slug);
}
