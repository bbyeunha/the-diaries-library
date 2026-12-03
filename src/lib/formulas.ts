import type { CollectionEntry } from 'astro:content';
import appliedArchitectures from '../data/applied-architectures.json';
import catalog from '../data/formulas.json';
import { withBase } from './site';

import { isMethodologyId, methodologyRegistry, versionAnchors } from './methodology-registry';
export { appliedArchitectures };
export { archiveMethods, methodologyRegistry } from './methodology-registry';
export const formulas = catalog.entries.map(entry => {
  if (!isMethodologyId(entry.slug)) throw new Error('Unknown archive entry: ' + entry.slug);
  const { name, version } = methodologyRegistry[entry.slug];
  return { ...entry, name, version };
});
export const archiveCopy = catalog.archive;
export function formulaUrl(slug: string, version?: string) {
  if (!isMethodologyId(slug)) throw new Error('Unknown methodology: ' + slug);
  const method = methodologyRegistry[slug];
  const anchor = (version ? versionAnchors[slug]?.[version] : undefined) ?? method.anchor;
  return withBase(method.path) + (anchor ? '#' + anchor : '');
}
export function relatedAudios(slug: string, audios: CollectionEntry<'audios'>[]) {
  return audios.filter(audio => audio.data.formulaRefs.some(ref => ref.slug === slug));
}
const images = import.meta.glob<{ default: ImageMetadata }>('../assets/formulas/*.jpg', { eager: true });
export function artwork(slug: string) {
  return images['../assets/formulas/' + slug + '.jpg'].default;
}


export function appliedMethods(
  architecture: (typeof appliedArchitectures)[keyof typeof appliedArchitectures],
  audios: CollectionEntry<'audios'>[],
) {
  const refs = audios.flatMap(audio => audio.data.formulaRefs);
  return Object.entries(architecture.parts).map(([slug, description]) => {
    const method = formulas.find(formula => formula.slug === slug);
    if (!method) throw new Error('Unknown formula: ' + slug);

    const ref = refs.find(ref => ref.slug === slug);
    if (!ref) throw new Error('Missing applied credit: ' + slug);
    return { slug, version: ref.version, name: ref?.version ? method.name + ' ' + ref.version : method.name, description };
  });
}
