// Shared verbatim with the public renderer. Resolve only this property's images;
// never persist automatic choices or consume a photograph from another property.
export function sectionImagesFor(property) {
  const photo = value => typeof value === 'string' && value.trim() && !/^(?:javascript|data|vbscript):/i.test(value) ? value : '';
  const cover = photo(property.media?.cover) || photo(property.hero?.coverImage);
  const visible = [...new Set((property.gallery?.images || []).filter(image => image.visible !== false && photo(image.source)).map(image => image.source))];
  const supporting = visible.filter(source => source !== cover);
  const used = new Set([cover].filter(Boolean));
  let previous = cover;
  const pick = saved => {
    const source = photo(saved) || supporting.find(image => !used.has(image)) || supporting.find(image => image !== previous) || visible.find(image => image !== previous) || supporting[0] || visible[0] || cover;
    if (source) used.add(source);
    previous = source;
    return source;
  };
  // Preserve the five legacy choices exactly, including the final/contact photo.
  const sections = property.media?.sections || {};
  const result = {
    property: pick(sections.property), features: pick(sections.features),
    location: pick(sections.location), distances: pick(sections.distances),
    final: pick(sections.final), price: ''
  };
  // Append the new choice without reshuffling legacy automatic assignments.
  result.price = photo(sections.price) || visible.find(image => !used.has(image))
    || supporting.find(image => image !== result.distances && image !== result.final)
    || visible.find(image => image !== result.final)
    || supporting.find(image => image !== result.distances) || visible[0] || cover;
  return result;
}

export function draftSectionImages(draft) {
  const first = draft.gallery?.find(image => image.visible !== false)?.source || '';
  const sections=Object.fromEntries(Object.entries(draft.mediaSections || {}).filter(([,source])=>draft.sourceProperty || !draft.gallery?.some(image=>image.source===source && image.visible===false)));
  return sectionImagesFor({hero:{coverImage:draft.heroCover || first},media:{cover:draft.mediaCover || '',sections},gallery:{images:draft.gallery || []}});
}
