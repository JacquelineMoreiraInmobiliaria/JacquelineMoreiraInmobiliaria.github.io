// Shared public/preview viewer. Media are references, never uploads or copies.
const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const galleryDataMarkup=(items,name)=>`<script type="application/json" data-gallery-data>${JSON.stringify({items:items.filter(x=>x.visible!==false),name}).replace(/</g,'\\u003c')}</script>`;
export const galleryDialogMarkup=name=>`<dialog class="lightbox" aria-label="Galería ampliada de ${escape(name)}"><div class="lightbox-frame"><button class="lightbox-control lightbox-close" type="button" aria-label="Cerrar imagen ampliada">×</button><button class="lightbox-control lightbox-previous" type="button" aria-label="Ver imagen anterior">‹</button><figure><img class="lightbox-image" src="" alt=""><figcaption class="lightbox-caption" aria-live="polite"></figcaption></figure><button class="lightbox-control lightbox-next" type="button" aria-label="Ver imagen siguiente">›</button></div></dialog>`;
export const viewerStyles=`.preserve-title-breaks{white-space:pre-line}.lightbox{position:fixed;inset:0;width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;border:0;padding:0;background:rgba(8,11,7,.96);color:white;z-index:1000}.lightbox:not([open]){display:none}.lightbox::backdrop{background:rgba(8,11,7,.96)}.lightbox-frame{position:relative;width:100%;height:100%;display:grid;place-items:center;padding:70px 90px 54px}.lightbox figure{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;margin:0}.lightbox-image{max-width:100%;max-height:calc(100dvh - 150px);object-fit:contain}.lightbox-caption{min-height:34px;padding-top:14px;font-size:.9rem;line-height:1.4;text-align:center}.lightbox-control{position:absolute;z-index:2;display:grid;place-items:center;width:58px;height:58px;padding:0;border:1px solid rgba(255,255,255,.5);border-radius:50%;background:rgba(22,29,19,.82);color:white;cursor:pointer;font-family:Arial,sans-serif;font-size:2.5rem;line-height:1}.lightbox-close{top:18px;right:22px;font-size:2rem}.lightbox-previous{left:20px;top:50%;transform:translateY(-50%)}.lightbox-next{right:20px;top:50%;transform:translateY(-50%)}.lightbox-control:disabled{display:none}.lightbox-control:focus-visible,[data-gallery-index]:focus-visible{outline:4px solid #d9f06b;outline-offset:4px}[data-gallery-index]{cursor:zoom-in}@media(max-width:600px){.lightbox-frame{padding:78px 12px 72px}.lightbox-control{width:54px;height:54px}.lightbox-close{top:14px;right:14px}.lightbox-previous{left:10px;top:auto;bottom:10px;transform:none}.lightbox-next{right:10px;top:auto;bottom:10px;transform:none}.lightbox-caption{padding-inline:64px;font-size:.78rem}}`;
// Intentionally self-contained: the exact same function is serialized into the
// opaque, CSP-restricted preview. No fetch, storage, forms or parent access.
export function mountGalleries(doc){
 for(const data of doc.querySelectorAll('[data-gallery-data]')){
  const root=data.closest('[data-gallery-root]')||doc.body;if(data.dataset.mounted)continue;data.dataset.mounted='1';
  let value;try{value=JSON.parse(data.textContent);}catch{continue;}
  const items=(value.items||[]).filter(x=>x.visible!==false);if(!items.length)continue;
  const dialog=root.querySelector('.lightbox');if(!dialog)continue;
  const image=dialog.querySelector('.lightbox-image'),caption=dialog.querySelector('.lightbox-caption'),close=dialog.querySelector('.lightbox-close'),prev=dialog.querySelector('.lightbox-previous'),next=dialog.querySelector('.lightbox-next');
  let index=0,opener=null,previousOverflow='',hadLock=false,touch=null;
  const show=n=>{index=(n+items.length)%items.length;const item=items[index];image.src=item.source;image.alt=item.alt??value.name??'';caption.textContent=`${index+1} de ${items.length} · ${item.alt||value.name||''}`;};
  prev.disabled=next.disabled=items.length<2;
  for(const button of root.querySelectorAll('[data-gallery-index]'))button.addEventListener('click',()=>{opener=button;show(Number(button.dataset.galleryIndex));previousOverflow=doc.body.style.overflow;hadLock=doc.body.classList.contains('lightbox-open');dialog.showModal();doc.body.style.overflow='hidden';doc.body.classList.add('lightbox-open');close.focus();});
  close.addEventListener('click',()=>dialog.close());prev.addEventListener('click',()=>show(index-1));next.addEventListener('click',()=>show(index+1));
  dialog.addEventListener('close',()=>{doc.body.style.overflow=previousOverflow;if(!hadLock)doc.body.classList.remove('lightbox-open');opener?.focus();});
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.classList?.contains('lightbox-frame'))dialog.close();});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));}});
  dialog.addEventListener('touchstart',e=>{touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
  dialog.addEventListener('touchmove',e=>{if(e.touches.length!==1)touch=null;},{passive:true});
  dialog.addEventListener('touchend',e=>{if(touch&&e.changedTouches.length===1){const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.2)show(index+(dx<0?1:-1));}touch=null;},{passive:true});
  dialog.addEventListener('touchcancel',()=>touch=null,{passive:true});
  image.addEventListener('error',()=>{caption.textContent=`${index+1} de ${items.length} · No se pudo cargar la fotografía`;});
 }
}
export function previewDocument(body,css){
 const imports=(css.match(/@import\s+url\([^)]*\)\s*;/g)||[]).join('');css=css.replace(/@import\s+url\([^)]*\)\s*;/g,'');
 const nonce=crypto.randomUUID().replaceAll('-','');
 const policy=`default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline' https://fonts.googleapis.com; img-src https:; media-src https:; font-src https://fonts.gstatic.com; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'`;
 return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${escape(policy)}"><style>${imports}html{font-size:18px}body{margin:0}@media(max-width:600px){html{font-size:17px}}${css}${viewerStyles}</style></head><body>${body}<script nonce="${nonce}">(${mountGalleries.toString()})(document);</script></body></html>`;
}

export function previewMediaSource(source){if(source?.startsWith('/media/'))return 'https://jacquelinemoreirainmobiliaria.github.io'+source;try{const u=new URL(source);return u.protocol==='https:'&&!u.username&&!u.password&&!/^\/api\/admin(?:\/|$)/.test(u.pathname)?source:'';}catch{return '';}}
