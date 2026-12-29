export const variant = import.meta.env.PRESENTATION_VARIANT || 'moreira';
if (!['moreira','colleague'].includes(variant)) throw new Error('Invalid PRESENTATION_VARIANT');
export const colleague = variant === 'colleague';
export const institutionalOrigin = 'https://jacquelinemoreirainmobiliaria.github.io';
export function renderMedia<T>(value:T):T {
 const clone = structuredClone(value) as any;
 const resolve=(url:string)=> url?.startsWith('/media/') ? institutionalOrigin+url : url;
 clone.hero.coverImage=resolve(clone.hero.coverImage);
 if(clone.hero.video?.source) clone.hero.video.source=resolve(clone.hero.video.source);
 for(const image of clone.gallery?.images||[]) image.source=resolve(image.source);
 if(clone.media?.cover) clone.media.cover=resolve(clone.media.cover);
 for(const key of Object.keys(clone.media?.sections||{})) clone.media.sections[key]=resolve(clone.media.sections[key]);
 return clone;
}
