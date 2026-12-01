import { getCollection } from 'astro:content';
import { VOLUMES_1_TO_2 } from '../data/noesis/volumes1to2';
import { VOLUMES_3_TO_5 } from '../data/noesis/volumes3to5';

type Passages = { es: string[]; en: string[] };

function plain(text: string) {
  return text.replace(/<[^>]+>/g, ' ').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

function passages(body: string): Passages {
  const result: Passages = { es: [], en: [] };
  let language: 'es' | 'en' | undefined;
  let depth = 0;
  for (const line of body.split(/\r?\n/)) {
    const start = line.match(/<(?:div|p)\b[^>]*data-(?:i18n-lang|lang-block)="(es|en)"/);
    if (start) language = start[1] === 'es' ? 'es' : 'en';
    if (!language) continue;
    const text = plain(line);
    if (text) result[language].push(text);
    depth += (line.match(/<div\b/g) || []).length - (line.match(/<\/div>/g) || []).length;
    if (depth === 0) language = undefined;
  }
  return result;
}

export async function GET() {
  const entries = await getCollection('audios');
  const index = Object.fromEntries(entries.map(entry => [entry.id, passages(entry.body || '')]));
  for (const chapter of [...VOLUMES_1_TO_2, ...VOLUMES_3_TO_5].flatMap(volume => volume.chapters)) {
    for (const lang of ['es','en'] as const) {
      const lines = [chapter.title[lang], chapter.intro?.[lang], ...(chapter.items?.[lang] ?? []),
        ...(chapter.subsections ?? []).flatMap(s => [s.title[lang], ...s.items[lang]]), chapter.note?.[lang]];
      for (const line of lines) if (line) index.noesis[lang].push(plain(line));
    }
  }
  return Response.json(index);
}
