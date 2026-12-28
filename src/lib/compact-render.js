import {featureBlocks} from './features.js';
import {galleryDataMarkup,galleryDialogMarkup} from './gallery-viewer.js';
import {sectionImagesFor} from './section-image-selection.js';
import {HIGHLIGHTS} from './icon-catalog.js';
// Shared renderer for the public build and the common editor's sandboxed preview.
// All editorial strings are escaped; no property/group/slug-specific branches.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const presentationFormat=p=>p.presentation?.format||'editorial';
export function setDraftFormat(d,value){
 if(!['editorial','compact'].includes(value))throw Error('invalid_format');
 const explicit=d.sourceProperty?.presentation?.format;
 d.presentation={...d.presentation};
 if(value==='editorial'&&explicit===undefined)delete d.presentation.format;else d.presentation.format=value;
 if(!Object.keys(d.presentation).length&&!Object.hasOwn(d.sourceProperty||{},'presentation'))delete d.presentation;
}
export function renderCompactProperty(p,settings={}, {colleague=false,resolveMedia=v=>v}={}){
 const safeMedia=v=>{if(typeof v!=='string')return '';if(/^\/media\/[a-zA-Z0-9_./-]+$/.test(v)&&!v.includes('..'))return v;try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?v:'';}catch{return '';}};
 const h=p.hero||{},a=p.media?.alt||{},photos=sectionImagesFor(p),prop=p.property||{},ctx=p.location?.context||{},titles=p.presentation?.titles||{};
 const gallery=p.gallery?.enabled?(p.gallery.images||[]).filter(x=>x.visible!==false&&safeMedia(x.source)):[];
 const shown=(p.summary||[]).filter(x=>x.show!==false),features=p.features||[],paragraphs=prop.paragraphs||[];
 const cover=p.media?.cover||h.coverImage,showDetails=!!(prop.headline||prop.sectionTitle||features.length),showContext=!!(ctx.headline||ctx.sectionTitle||ctx.items?.length),hasMap=p.location?.enabled&&Number.isFinite(p.location.latitude)&&Number.isFinite(p.location.longitude);
 const img=(src,alt='',cls='')=>safeMedia(src)?`<img class="${esc(cls)}" src="${esc(resolveMedia(src))}" alt="${esc(alt)}" loading="lazy">`:'';
 const copy=v=>esc(v).replace(/\n/g,'<br>');
 const phone=p.contact?.useDefault===false?p.contact.whatsapp:settings.whatsapp,email=p.contact?.useDefault===false?p.contact.email:settings.email;
 const inquiry=encodeURIComponent(`Hola, me interesa ${p.name}.`);
 const contacts=()=>`${phone?`<a class="compact-button compact-button-primary" href="https://wa.me/${esc(phone)}?text=${inquiry}" target="_blank" rel="noopener">CONTACTAR POR WHATSAPP</a>`:''}${email?`<a class="compact-button compact-button-outline" href="mailto:${esc(email)}?subject=${encodeURIComponent(p.name)}">ENVIAR EMAIL</a>`:''}`;
 const section=(id,source,alt,body,cls='')=>`<section id="${id}" class="compact-split ${cls}">${source?`<div class="compact-split-media">${img(source,alt)}</div>`:''}<div class="compact-split-copy">${body}</div></section>`;
 const icons={home:'⌂',land:'○',surface:'□',view:'↗',pool:'○',bed:'▰',bath:'♧',temperature:'♨',garage:'⌂','stat-land':'□','stat-built':'⌂','stat-home':'⌂'};
 const icon=id=>{const known=HIGHLIGHTS.find(x=>x.icon===id);return known?`<svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${known.path}"/></svg>`:(icons[id]||'◇');};
 return `<div class="compact-page" data-gallery-root data-presentation-format="compact" data-variant="${colleague?'colleague':'moreira'}">
 <nav class="compact-nav">${!colleague?`<a href="${esc(settings.website)}" aria-label="${esc(settings.company)}">${img(settings.logo,settings.company)}</a>`:''}${!colleague&&(phone||email)?'<a class="compact-nav-contact" href="#contacto">CONSULTAR</a>':''}</nav>
 <main><header class="compact-hero">${h.video?.enabled&&safeMedia(h.video.source)?`<video autoplay muted loop playsinline src="${esc(resolveMedia(h.video.source))}"></video>`:img(cover,a.cover??p.name)}<div class="compact-hero-shade"></div><div class="compact-hero-copy">${h.eyebrow?`<p class="compact-kicker">${esc(h.eyebrow)}</p>`:''}<h1>${esc(p.name)}</h1>${h.subtitle?`<p class="compact-place">${esc(h.subtitle)}</p>`:''}${h.description?`<h2>${copy(h.description)}</h2>`:''}<div class="compact-actions">${!colleague&&phone?`<a class="compact-button compact-button-primary" href="https://wa.me/${esc(phone)}?text=${inquiry}">CONSULTAR POR WHATSAPP</a>`:''}${showDetails?'<a class="compact-button compact-button-outline" href="#propiedad">VER DETALLES</a>':''}</div></div></header>
 ${(paragraphs.length||shown.length)?`<section class="compact-intro">${paragraphs.length?`<div class="compact-intro-copy">${paragraphs.map(v=>`<p class="compact-property-description">${esc(v)}</p>`).join('')}</div>`:''}${shown.length?`<div class="compact-stat-grid" aria-label="Datos destacados">${shown.map(v=>`<div><span class="compact-icon" aria-hidden="true">${v.symbol?esc(v.symbol):icon(v.icon)}</span><strong>${copy(v.label)}<br>${copy(v.value)}</strong></div>`).join('')}</div>`:''}</section>`:''}
 ${showDetails?section('propiedad',(p.media?.sections?.features||p.media?.sections?.property||photos.property),(p.media?.sections?.features?a.features:a.property)??p.name,`${prop.sectionTitle?`<p class="compact-kicker">${esc(prop.sectionTitle)}</p>`:''}${prop.headline?`<h2>${copy(prop.headline)}</h2>`:''}${titles.features!==undefined?`<h3>${esc(titles.features)}</h3>`:''}${featureBlocks(p).map(b=>`${b.title?`<h3>${esc(b.title)}</h3>`:''}<ul>${b.items.map(v=>`<li>${esc(v.label)}</li>`).join('')}</ul>`).join('')}`):''}
 ${showContext?section('entorno',photos.location,a.location??'',`${ctx.sectionTitle?`<p class="compact-kicker">${esc(ctx.sectionTitle)}</p>`:''}${ctx.headline?`<h2>${copy(ctx.headline)}</h2>`:''}${ctx.items?.length?`<div class="compact-location-cards">${ctx.items.map(v=>`<div><strong>${esc(v.label)}</strong><span>${esc(v.text)}</span></div>`).join('')}</div>`:''}`,'compact-connection'):''}
 ${hasMap?section('ubicacion',null,'',`<h2>${esc(p.location.visibleName||'Ubicación')}</h2>${p.location.address?`<p>${esc(p.location.address)}</p>`:''}<a class="compact-button" href="https://www.google.com/maps/search/?api=1&amp;query=${p.location.latitude},${p.location.longitude}" target="_blank" rel="noopener">ABRIR EN GOOGLE MAPS</a>`):''}
 ${p.distances?.enabled&&p.distances.items?.length?section('distancias',photos.distances,a.distances??'',`<h2>${esc(titles.distances||'Distancias')}</h2><div class="compact-location-cards">${p.distances.items.map(v=>`<div><strong>${esc(v.destination)}</strong><span>${esc(v.distance)}</span></div>`).join('')}</div>`):''}
 ${gallery.length?`<section id="galeria" aria-label="${esc(titles.gallery||'Galería de '+p.name)}" class="compact-gallery">${titles.gallery?`<h2>${esc(titles.gallery)}</h2>`:''}${gallery.map((v,i)=>`<button type="button" data-gallery-index="${i}" class="${i===0?'compact-gallery-wide':''}" aria-label="Ampliar ${esc(v.alt||p.name)}">${img(v.source,v.alt||p.name)}</button>`).join('')}</section>${galleryDialogMarkup(p.name)}${galleryDataMarkup(gallery.map(v=>({...v,alt:v.alt||p.name,source:resolveMedia(v.source)})),p.name)}`:''}
 ${p.price?.trim()?`<section id="precio" class="property-price" aria-labelledby="price-label">${img(photos.price,a.price??'','price-media')}<div class="price-copy"><p id="price-label" class="price-label">VALOR DE LA PROPIEDAD</p><span class="price-divider" aria-hidden="true"></span><h2 class="price-amount">${esc(p.price)}</h2><p class="price-caption">Precio de publicación</p></div></section>`:''}
 ${!colleague&&(phone||email)?`<section id="contacto" class="compact-cta">${img(photos.final,a.final??'')}<div class="compact-cta-shade"></div><div class="compact-cta-copy">${h.eyebrow?`<p class="compact-kicker">${esc(h.eyebrow)}</p>`:''}${p.contact?.title!==''?`<h2>${esc(p.contact?.title??`¿Te interesa ${p.name}?`)}</h2>`:''}${p.contact?.description?`<p>${esc(p.contact.description)}</p>`:''}<div class="compact-actions">${contacts()}</div></div></section>`:''}</main>
 <footer class="compact-footer">${!colleague?`<strong>${esc(settings.company)}</strong>`:''}<span>Presentación digital de la propiedad</span></footer></div>`;
}
