export type GalaxyDeviceTier = 'desktop' | 'tablet' | 'mobile';

export interface GalaxyQualityProfile {
  tier: GalaxyDeviceTier;
  reducedMotion: boolean;
  starCount: number;
  dustCount: number;
  nodeCount: number;
  maxLinkDistance: number;
  maxConcurrentMeteors: number;
  meteorMinIntervalMs: number;
  meteorMaxIntervalMs: number;
  maxDpr: number;
}

export interface StarParticle {
  x: number;
  y: number;
  radius: number;
  depth: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  driftX: number;
  driftY: number;
  tint: 'white' | 'blue' | 'cyan';
}

export interface CyberDustParticle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  color: 'blue' | 'cyan';
}

export interface NetworkNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulsePhase: number;
  depth: number;
}

export interface NetworkPulse {
  fromIndex: number;
  toIndex: number;
  progress: number;
  speed: number;
  color: 'blue' | 'cyan';
}

export interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  width: number;
  life: number;
  maxLife: number;
  brightness: number;
}

export interface SectionAtmosphere {
  heroWeight: number;
  networkVisibility: number;
  meteorProbabilityMultiplier: number;
}

export function getGalaxyQualityProfile(
  viewportWidth: number,
  reducedMotion: boolean,
): GalaxyQualityProfile {
  if (viewportWidth < 640) {
    return {
      tier: 'mobile',
      reducedMotion,
      starCount: 90,
      dustCount: 12,
      nodeCount: 9,
      maxLinkDistance: 135,
      maxConcurrentMeteors: reducedMotion ? 0 : 1,
      meteorMinIntervalMs: 4200,
      meteorMaxIntervalMs: 7400,
      maxDpr: 1.25,
    };
  }

  if (viewportWidth < 1024) {
    return {
      tier: 'tablet',
      reducedMotion,
      starCount: 155,
      dustCount: 22,
      nodeCount: 16,
      maxLinkDistance: 165,
      maxConcurrentMeteors: reducedMotion ? 0 : 1,
      meteorMinIntervalMs: 3600,
      meteorMaxIntervalMs: 6800,
      maxDpr: 1.5,
    };
  }

  return {
    tier: 'desktop',
    reducedMotion,
    starCount: 240,
    dustCount: 36,
    nodeCount: 26,
    maxLinkDistance: 190,
    maxConcurrentMeteors: reducedMotion ? 0 : 2,
    meteorMinIntervalMs: 3000,
    meteorMaxIntervalMs: 6600,
    maxDpr: 1.5,
  };
}

export function computeSectionAtmosphere(
  scrollY: number,
  viewportHeight: number,
): SectionAtmosphere {
  const safeHeight = Math.max(viewportHeight, 480);
  const heroProgress = Math.max(0, Math.min(1, scrollY / (safeHeight * 1.15)));
  const heroWeight = 1 - heroProgress * 0.65;

  // Network topology subtly intensifies once scrolling past Hero into About/Skills/Projects,
  // then softens gently near the Footer.
  const scrollPages = scrollY / safeHeight;
  const networkBoost =
    scrollPages >= 0.55 && scrollPages <= 4.2
      ? Math.sin(Math.min(1, (scrollPages - 0.55) / 3.65) * Math.PI) * 0.42
      : 0;
  const footerFade = scrollPages > 5.2 ? Math.max(0.45, 1 - (scrollPages - 5.2) * 0.28) : 1;

  return {
    heroWeight,
    networkVisibility: Math.min(1, (0.62 + networkBoost) * footerFade),
    meteorProbabilityMultiplier: Math.max(0.28, heroWeight),
  };
}

export function computeMouseProximityGlow(
  nodeX: number,
  nodeY: number,
  pointerX: number | null,
  pointerY: number | null,
  radius = 180,
): number {
  if (pointerX === null || pointerY === null || radius <= 0) {
    return 0;
  }
  const dx = nodeX - pointerX;
  const dy = nodeY - pointerY;
  const distSq = dx * dx + dy * dy;
  const maxSq = radius * radius;
  if (distSq >= maxSq) {
    return 0;
  }
  const linear = 1 - Math.sqrt(distSq) / radius;
  return linear * linear;
}

export function createStarfield(
  width: number,
  height: number,
  count: number,
  rng: () => number = Math.random,
): StarParticle[] {
  const safeW = Math.max(width, 320);
  const safeH = Math.max(height, 320);
  const stars: StarParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    const layerRoll = rng();
    const depth = layerRoll < 0.55 ? 0.22 : layerRoll < 0.85 ? 0.52 : 0.9;
    const tintRoll = rng();
    const tint: StarParticle['tint'] =
      tintRoll < 0.72 ? 'white' : tintRoll < 0.88 ? 'blue' : 'cyan';

    stars.push({
      x: rng() * safeW,
      y: rng() * safeH,
      radius: (0.45 + rng() * 1.15) * (0.65 + depth * 0.55),
      depth,
      baseAlpha: 0.22 + rng() * 0.62 * (0.6 + depth * 0.4),
      twinklePhase: rng() * Math.PI * 2,
      twinkleSpeed: 0.5 + rng() * 1.8,
      driftX: (rng() - 0.5) * 4 * depth,
      driftY: (rng() - 0.5) * 3 * depth,
      tint,
    });
  }

  return stars;
}

export function createCyberDust(
  width: number,
  height: number,
  count: number,
  rng: () => number = Math.random,
): CyberDustParticle[] {
  const safeW = Math.max(width, 320);
  const safeH = Math.max(height, 320);
  const dust: CyberDustParticle[] = [];

  for (let i = 0; i < count; i += 1) {
    dust.push({
      x: rng() * safeW,
      y: rng() * safeH,
      radius: 1.4 + rng() * 2.4,
      vx: (rng() - 0.5) * 14,
      vy: -4 - rng() * 10,
      alpha: 0.14 + rng() * 0.26,
      phase: rng() * Math.PI * 2,
      color: rng() < 0.58 ? 'blue' : 'cyan',
    });
  }

  return dust;
}

export function createNetworkNodes(
  width: number,
  height: number,
  count: number,
  rng: () => number = Math.random,
): NetworkNode[] {
  const safeW = Math.max(width, 320);
  const safeH = Math.max(height, 320);
  const nodes: NetworkNode[] = [];

  for (let i = 0; i < count; i += 1) {
    nodes.push({
      x: rng() * safeW,
      y: rng() * safeH,
      vx: (rng() - 0.5) * 15,
      vy: (rng() - 0.5) * 12,
      radius: 1.5 + rng() * 1.6,
      pulsePhase: rng() * Math.PI * 2,
      depth: 0.35 + rng() * 0.55,
    });
  }

  return nodes;
}

export function spawnShootingStar(
  width: number,
  height: number,
  rng: () => number = Math.random,
): ShootingStar {
  const safeW = Math.max(width, 320);
  const safeH = Math.max(height, 320);
  const fromLeftHalf = rng() < 0.65;
  const startX = fromLeftHalf
    ? safeW * (0.08 + rng() * 0.48)
    : safeW * (0.55 + rng() * 0.4);
  const startY = safeH * (0.04 + rng() * 0.28);

  const angleRad = ((24 + rng() * 18) * Math.PI) / 180;
  const speed = 640 + rng() * 380;

  return {
    x: startX,
    y: startY,
    vx: Math.cos(angleRad) * speed,
    vy: Math.sin(angleRad) * speed,
    length: 110 + rng() * 95,
    width: 1.35 + rng() * 1.15,
    life: 0,
    maxLife: 0.72 + rng() * 0.48,
    brightness: 0.72 + rng() * 0.28,
  };
}
