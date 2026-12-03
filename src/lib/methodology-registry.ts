export const methodologyRegistry = {
  aurelis: { name: 'AURELIS', version: '3.3', kind: 'composition', path: '/formulas/aurelis/', anchor: null, aliases: [], status: 'documented', roles: ['main'] },
  continuum: { name: 'CONTINUUM', version: 'II', kind: 'reinforcement', path: '/formulas/continuum/', anchor: null, aliases: [], status: 'documented', roles: ['reinforcement'] },
  'semantic-knowledge-integration': { name: 'Semantic Knowledge Integration', version: null, kind: 'technique', path: '/formulas/semantic-knowledge-integration/', anchor: null, aliases: ['SKI'], status: 'documented', roles: ['technique'] },
  recursia: { name: 'RECURSIA', version: null, kind: 'technique', path: '/formulas/aurelis/', anchor: 'recursia', aliases: ['Recursive Affirmation Architecture'], status: 'provisional', roles: ['technique'], parent: 'aurelis' },
  eni: { name: 'ENI', version: null, kind: 'technique', path: '/formulas/aurelis/', anchor: 'eni', aliases: ['Experiential Narrative Integration'], status: 'provisional', roles: ['technique'], parent: 'aurelis' },
  syneris: { name: 'SYNERIS', version: null, kind: 'applied', path: '/audios/project-duval/', anchor: 'methodology', aliases: ['/formulas/syneris/'], status: 'documented', roles: ['main'] },
  noesis: { name: 'NOESIS', version: null, kind: 'applied', path: '/audios/noesis/', anchor: 'methodology', aliases: ['/formulas/noesis/'], status: 'documented', roles: [] },
} as const;

export type MethodologyId = keyof typeof methodologyRegistry;
export type MethodologyRole = (typeof methodologyRegistry)[MethodologyId]['roles'][number];
export const archiveMethods = ['aurelis', 'continuum', 'semantic-knowledge-integration'] as const;
export const methodologyIds = Object.keys(methodologyRegistry) as [MethodologyId, ...MethodologyId[]];

export function isMethodologyId(id: string): id is MethodologyId {
  return Object.hasOwn(methodologyRegistry, id);
}

export const versionAnchors: Partial<Record<MethodologyId, Readonly<Record<string, string>>>> = {
  aurelis: { '3.3': 'version-3-3', IV: 'version-4' },
  continuum: { II: 'version-ii' },
};

export function validateMethodologyRef(ref: { slug: MethodologyId; role: MethodologyRole; version?: string }) {
  const method = methodologyRegistry[ref.slug];
  return method.roles.some(role => role === ref.role) && (ref.version === (method.version ?? undefined) || (ref.version !== undefined && Object.hasOwn(versionAnchors[ref.slug] ?? {}, ref.version)));
}