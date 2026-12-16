import { useEffect, useRef } from 'react';
import { useTheme } from '../theme/ThemeContext';
import type { ThemeMode } from '../theme/themeLogic';
import {
  computeMouseProximityGlow,
  computeSectionAtmosphere,
  createCyberDust,
  createNetworkNodes,
  createStarfield,
  getGalaxyQualityProfile,
  spawnShootingStar,
  type CyberDustParticle,
  type GalaxyQualityProfile,
  type NetworkNode,
  type NetworkPulse,
  type ShootingStar,
  type StarParticle,
} from '../utils/cyberGalaxy';

function wrapCoordinate(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }
  const mod = value % max;
  return mod < 0 ? mod + max : mod;
}

function buildNebulaCache(
  width: number,
  height: number,
  themeMode: ThemeMode,
): HTMLCanvasElement {
  const offscreen = document.createElement('canvas');
  offscreen.width = Math.max(1, Math.floor(width));
  offscreen.height = Math.max(1, Math.floor(height));
  const octx = offscreen.getContext('2d');
  if (!octx) {
    return offscreen;
  }

  if (themeMode === 'light') {
    const cloud1 = octx.createRadialGradient(
      width * 0.74,
      height * 0.28,
      0,
      width * 0.74,
      height * 0.28,
      Math.max(width, height) * 0.56,
    );
    cloud1.addColorStop(0, 'rgba(37, 99, 235, 0.09)');
    cloud1.addColorStop(0.45, 'rgba(14, 165, 233, 0.05)');
    cloud1.addColorStop(1, 'rgba(248, 250, 252, 0)');
    octx.fillStyle = cloud1;
    octx.fillRect(0, 0, width, height);

    const cloud2 = octx.createRadialGradient(
      width * 0.2,
      height * 0.68,
      0,
      width * 0.2,
      height * 0.68,
      Math.max(width, height) * 0.48,
    );
    cloud2.addColorStop(0, 'rgba(2, 132, 199, 0.07)');
    cloud2.addColorStop(0.5, 'rgba(37, 99, 235, 0.035)');
    cloud2.addColorStop(1, 'rgba(248, 250, 252, 0)');
    octx.fillStyle = cloud2;
    octx.fillRect(0, 0, width, height);

    return offscreen;
  }

  // Soft galactic diagonal nebula ribbons and deep-space illumination
  const cloud1 = octx.createRadialGradient(
    width * 0.74,
    height * 0.28,
    0,
    width * 0.74,
    height * 0.28,
    Math.max(width, height) * 0.56,
  );
  cloud1.addColorStop(0, 'rgba(37, 99, 235, 0.22)');
  cloud1.addColorStop(0.45, 'rgba(34, 211, 238, 0.085)');
  cloud1.addColorStop(1, 'rgba(5, 8, 22, 0)');
  octx.fillStyle = cloud1;
  octx.fillRect(0, 0, width, height);

  const cloud2 = octx.createRadialGradient(
    width * 0.2,
    height * 0.68,
    0,
    width * 0.2,
    height * 0.68,
    Math.max(width, height) * 0.48,
  );
  cloud2.addColorStop(0, 'rgba(34, 211, 238, 0.12)');
  cloud2.addColorStop(0.5, 'rgba(37, 99, 235, 0.065)');
  cloud2.addColorStop(1, 'rgba(5, 8, 22, 0)');
  octx.fillStyle = cloud2;
  octx.fillRect(0, 0, width, height);

  const cloud3 = octx.createRadialGradient(
    width * 0.48,
    height * 0.12,
    0,
    width * 0.48,
    height * 0.12,
    Math.max(width, height) * 0.42,
  );
  cloud3.addColorStop(0, 'rgba(16, 26, 46, 0.55)');
  cloud3.addColorStop(0.6, 'rgba(37, 99, 235, 0.05)');
  cloud3.addColorStop(1, 'rgba(5, 8, 22, 0)');
  octx.fillStyle = cloud3;
  octx.fillRect(0, 0, width, height);

  return offscreen;
}

export function CyberGalaxyBackground() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const themeRef = useRef<ThemeMode>(theme);
  const redrawRef = useRef<((rebuildNebula?: boolean) => void) | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    themeRef.current = theme;
    redrawRef.current?.(true);
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let width = window.innerWidth;
    let height = window.innerHeight;
    let profile: GalaxyQualityProfile = getGalaxyQualityProfile(
      width,
      motionQuery.matches,
    );

    let stars: StarParticle[] = [];
    let dust: CyberDustParticle[] = [];
    let nodes: NetworkNode[] = [];
    let pulses: NetworkPulse[] = [];
    let meteors: ShootingStar[] = [];
    let nebulaCache: HTMLCanvasElement | null = null;

    let pointerX: number | null = null;
    let pointerY: number | null = null;
    let smoothOffsetX = 0;
    let smoothOffsetY = 0;
    let currentScrollY = window.scrollY;
    let smoothScrollY = currentScrollY;

    let rafId: number | null = null;
    let frameTimerId: number | null = null;
    let lastTimestamp = performance.now();
    let meteorCooldownMs = 900;
    let pulseSpawnTimerMs = 600;

    const syncMetadataAttributes = () => {
      container.dataset.mode = profile.reducedMotion ? 'reduced-motion' : 'animated';
      container.dataset.profile = profile.tier;
    };

    const initializeScene = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      profile = getGalaxyQualityProfile(width, motionQuery.matches);
      syncMetadataAttributes();

      const dpr = Math.min(window.devicePixelRatio || 1, profile.maxDpr);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars = createStarfield(width, height, profile.starCount);
      dust = createCyberDust(width, height, profile.dustCount);
      nodes = createNetworkNodes(width, height, profile.nodeCount);
      pulses = [];
      meteors = [];
      nebulaCache = buildNebulaCache(width, height, themeRef.current);
      meteorCooldownMs = profile.reducedMotion ? 999999 : 900;
    };

    const drawFrame = (timeSec: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle scroll & pointer damping
      const targetOffsetX =
        pointerX !== null ? ((pointerX - width * 0.5) / Math.max(width, 1)) * 18 : 0;
      const targetOffsetY =
        pointerY !== null ? ((pointerY - height * 0.5) / Math.max(height, 1)) * 14 : 0;
      const lerp = profile.reducedMotion ? 1 : Math.min(1, dt * 4.5);
      smoothOffsetX += (targetOffsetX - smoothOffsetX) * lerp;
      smoothOffsetY += (targetOffsetY - smoothOffsetY) * lerp;
      smoothScrollY += (currentScrollY - smoothScrollY) * lerp;

      const atmosphere = computeSectionAtmosphere(smoothScrollY, height);

      // 1. Pre-rendered nebula layer (compositor-fast drawImage)
      if (nebulaCache) {
        ctx.save();
        ctx.globalAlpha = 0.65 + atmosphere.heroWeight * 0.35;
        const nebulaShiftY = -((smoothScrollY * 0.04) % 90);
        ctx.drawImage(
          nebulaCache,
          -smoothOffsetX * 0.35,
          nebulaShiftY - smoothOffsetY * 0.35,
          width,
          height,
        );
        ctx.restore();
      }

      // 2. Layered starfield with twinkling and subtle depth parallax
      for (let i = 0; i < stars.length; i += 1) {
        const star = stars[i];
        if (!profile.reducedMotion) {
          star.x = wrapCoordinate(star.x + star.driftX * dt, width);
          star.y = wrapCoordinate(star.y + star.driftY * dt, height);
        }

        const parallaxX = wrapCoordinate(
          star.x - smoothOffsetX * star.depth,
          width,
        );
        const parallaxY = wrapCoordinate(
          star.y - smoothScrollY * (0.045 * star.depth) - smoothOffsetY * star.depth,
          height,
        );

        const twinkle = profile.reducedMotion
          ? 0.9
          : 0.58 + 0.42 * Math.sin(timeSec * star.twinkleSpeed + star.twinklePhase);
        const alpha = Math.min(1, star.baseAlpha * twinkle);
        const lightModeAlpha = Math.round(alpha * 0.34 * 20) / 20;
        const aFixed = Math.round(alpha * 20) / 20;
        const lightModeFrame = themeRef.current === 'light';

        if (lightModeFrame) {
          if (star.tint === 'cyan') {
            ctx.fillStyle = `rgba(2, 132, 199, ${lightModeAlpha})`;
          } else if (star.tint === 'blue') {
            ctx.fillStyle = `rgba(37, 99, 235, ${lightModeAlpha})`;
          } else {
            ctx.fillStyle = `rgba(100, 116, 139, ${(lightModeAlpha * 0.75).toFixed(3)})`;
          }
        } else if (star.tint === 'cyan') {
          ctx.fillStyle = `rgba(34, 211, 238, ${aFixed})`;
        } else if (star.tint === 'blue') {
          ctx.fillStyle = `rgba(147, 197, 253, ${aFixed})`;
        } else {
          ctx.fillStyle = `rgba(248, 250, 252, ${aFixed})`;
        }

        if (star.radius <= 1.05) {
          const size = star.radius * 2;
          ctx.fillRect(parallaxX - star.radius, parallaxY - star.radius, size, size);
        } else {
          ctx.beginPath();
          ctx.arc(parallaxX, parallaxY, star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Subtle glowing blue & cyan cyber dust particles
      const isLightFrame = themeRef.current === 'light';
      for (let i = 0; i < dust.length; i += 1) {
        const p = dust[i];
        if (!profile.reducedMotion) {
          p.x = wrapCoordinate(p.x + p.vx * dt, width);
          p.y = wrapCoordinate(p.y + p.vy * dt, height);
        }

        const dx = wrapCoordinate(p.x - smoothOffsetX * 0.65, width);
        const dy = wrapCoordinate(
          p.y - smoothScrollY * 0.03 - smoothOffsetY * 0.65,
          height,
        );
        const pulse = profile.reducedMotion
          ? 1
          : 0.72 + 0.28 * Math.sin(timeSec * 1.1 + p.phase);
        const alpha = p.alpha * pulse * (0.7 + atmosphere.heroWeight * 0.3);

        if (isLightFrame) {
          ctx.fillStyle =
            p.color === 'cyan'
              ? `rgba(2, 132, 199, ${(alpha * 0.65).toFixed(3)})`
              : `rgba(37, 99, 235, ${(alpha * 0.75).toFixed(3)})`;
        } else {
          ctx.fillStyle =
            p.color === 'cyan'
              ? `rgba(34, 211, 238, ${alpha.toFixed(3)})`
              : `rgba(37, 99, 235, ${(alpha * 1.15).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(dx, dy, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Cybersecurity network topology nodes, links, and traveling pulses
      const renderedNodes: Array<{ x: number; y: number; glow: number }> = new Array(
        nodes.length,
      );

      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];
        if (!profile.reducedMotion) {
          node.x += node.vx * dt;
          node.y += node.vy * dt;
          if (node.x < 0 || node.x > width) {
            node.vx *= -1;
            node.x = Math.max(0, Math.min(width, node.x));
          }
          if (node.y < 0 || node.y > height) {
            node.vy *= -1;
            node.y = Math.max(0, Math.min(height, node.y));
          }
        }

        const rx = node.x - smoothOffsetX * node.depth * 0.7;
        const ry = wrapCoordinate(
          node.y - smoothScrollY * (0.025 * node.depth) - smoothOffsetY * node.depth * 0.7,
          height,
        );
        const glow = computeMouseProximityGlow(rx, ry, pointerX, pointerY, 190);
        renderedNodes[i] = { x: rx, y: ry, glow };
      }

      const maxDistSq = profile.maxLinkDistance * profile.maxLinkDistance;
      const connectedPairs: Array<[number, number]> = [];

      ctx.lineWidth = 0.85;
      for (let i = 0; i < renderedNodes.length; i += 1) {
        const a = renderedNodes[i];
        for (let j = i + 1; j < renderedNodes.length; j += 1) {
          const b = renderedNodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const falloff = 1 - Math.sqrt(distSq) / profile.maxLinkDistance;
            const hoverBoost = Math.max(a.glow, b.glow) * 0.16;
            const linkAlpha =
              (0.055 + falloff * 0.085) * atmosphere.networkVisibility + hoverBoost;

            if (isLightFrame) {
              ctx.strokeStyle =
                hoverBoost > 0.03
                  ? `rgba(2, 132, 199, ${Math.min(0.24, linkAlpha * 0.9).toFixed(3)})`
                  : `rgba(37, 99, 235, ${Math.min(0.15, linkAlpha * 0.75).toFixed(3)})`;
            } else {
              ctx.strokeStyle =
                hoverBoost > 0.03
                  ? `rgba(34, 211, 238, ${Math.min(0.32, linkAlpha).toFixed(3)})`
                  : `rgba(59, 130, 246, ${Math.min(0.22, linkAlpha).toFixed(3)})`;
            }
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (connectedPairs.length < 36) {
              connectedPairs.push([i, j]);
            }
          }
        }
      }

      // Soft data pulses traveling along selected network edges
      if (!profile.reducedMotion && connectedPairs.length > 0) {
        pulseSpawnTimerMs -= dt * 1000;
        if (pulseSpawnTimerMs <= 0 && pulses.length < (profile.tier === 'mobile' ? 2 : 5)) {
          const pair =
            connectedPairs[Math.floor(Math.random() * connectedPairs.length)];
          const reverse = Math.random() < 0.5;
          pulses.push({
            fromIndex: reverse ? pair[1] : pair[0],
            toIndex: reverse ? pair[0] : pair[1],
            progress: 0,
            speed: 0.42 + Math.random() * 0.45,
            color: Math.random() < 0.72 ? 'cyan' : 'blue',
          });
          pulseSpawnTimerMs = 750 + Math.random() * 1100;
        }
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const pulse = pulses[i];
        pulse.progress += pulse.speed * dt;
        if (pulse.progress >= 1) {
          pulses.splice(i, 1);
          continue;
        }
        const from = renderedNodes[pulse.fromIndex];
        const to = renderedNodes[pulse.toIndex];
        if (!from || !to) {
          pulses.splice(i, 1);
          continue;
        }
        const dx = from.x - to.x;
        const dy = from.y - to.y;
        if (dx * dx + dy * dy > maxDistSq * 1.25) {
          pulses.splice(i, 1);
          continue;
        }
        const px = from.x + (to.x - from.x) * pulse.progress;
        const py = from.y + (to.y - from.y) * pulse.progress;
        const fade = Math.sin(pulse.progress * Math.PI);

        if (isLightFrame) {
          ctx.fillStyle =
            pulse.color === 'cyan'
              ? `rgba(2, 132, 199, ${(0.42 * fade).toFixed(3)})`
              : `rgba(37, 99, 235, ${(0.42 * fade).toFixed(3)})`;
        } else {
          ctx.fillStyle =
            pulse.color === 'cyan'
              ? `rgba(34, 211, 238, ${(0.55 * fade).toFixed(3)})`
              : `rgba(96, 165, 250, ${(0.55 * fade).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(px, py, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw network nodes with optional mouse-proximity cyan halo
      for (let i = 0; i < renderedNodes.length; i += 1) {
        const r = renderedNodes[i];
        const n = nodes[i];
        const pulse = profile.reducedMotion
          ? 0.9
          : 0.72 + 0.28 * Math.sin(timeSec * 1.6 + n.pulsePhase);
        const nodeAlpha = (0.28 + r.glow * 0.52) * pulse * atmosphere.networkVisibility;

        if (r.glow > 0.04) {
          ctx.fillStyle = isLightFrame
            ? `rgba(2, 132, 199, ${(r.glow * 0.16).toFixed(3)})`
            : `rgba(34, 211, 238, ${(r.glow * 0.22).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(r.x, r.y, n.radius * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        if (isLightFrame) {
          ctx.fillStyle =
            r.glow > 0.08
              ? `rgba(2, 132, 199, ${Math.min(0.65, nodeAlpha * 0.8).toFixed(3)})`
              : `rgba(37, 99, 235, ${Math.min(0.45, nodeAlpha * 0.75).toFixed(3)})`;
        } else {
          ctx.fillStyle =
            r.glow > 0.08
              ? `rgba(34, 211, 238, ${Math.min(0.9, nodeAlpha).toFixed(3)})`
              : `rgba(96, 165, 250, ${Math.min(0.65, nodeAlpha).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, n.radius + r.glow * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Shooting stars / meteors (every ~3-7s, stronger in Hero, fewer below)
      if (!profile.reducedMotion && profile.maxConcurrentMeteors > 0) {
        meteorCooldownMs -= dt * 1000 * atmosphere.meteorProbabilityMultiplier;
        if (
          meteorCooldownMs <= 0 &&
          meteors.length < profile.maxConcurrentMeteors
        ) {
          meteors.push(spawnShootingStar(width, height));
          const span =
            profile.meteorMaxIntervalMs - profile.meteorMinIntervalMs;
          meteorCooldownMs =
            profile.meteorMinIntervalMs + Math.random() * span;
        }
      }

      for (let i = meteors.length - 1; i >= 0; i -= 1) {
        const m = meteors[i];
        m.life += dt;
        if (m.life >= m.maxLife) {
          meteors.splice(i, 1);
          continue;
        }

        // Smooth acceleration during travel
        const accel = 1 + (m.life / m.maxLife) * 0.35;
        m.x += m.vx * accel * dt;
        m.y += m.vy * accel * dt;

        const lifeRatio = m.life / m.maxLife;
        const opacity =
          lifeRatio < 0.16
            ? lifeRatio / 0.16
            : lifeRatio > 0.72
              ? Math.max(0, (1 - lifeRatio) / 0.28)
              : 1;
        const finalAlpha = opacity * m.brightness * (isLightFrame ? 0.52 : 1);

        const speedMag = Math.hypot(m.vx, m.vy) || 1;
        const tailX = m.x - (m.vx / speedMag) * m.length;
        const tailY = m.y - (m.vy / speedMag) * m.length;

        const trailGradient = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
        if (isLightFrame) {
          trailGradient.addColorStop(
            0,
            `rgba(37, 99, 235, ${(0.85 * finalAlpha).toFixed(3)})`,
          );
          trailGradient.addColorStop(
            0.28,
            `rgba(2, 132, 199, ${(0.55 * finalAlpha).toFixed(3)})`,
          );
          trailGradient.addColorStop(1, 'rgba(37, 99, 235, 0)');
        } else {
          trailGradient.addColorStop(
            0,
            `rgba(248, 250, 252, ${(0.95 * finalAlpha).toFixed(3)})`,
          );
          trailGradient.addColorStop(
            0.22,
            `rgba(34, 211, 238, ${(0.72 * finalAlpha).toFixed(3)})`,
          );
          trailGradient.addColorStop(
            0.6,
            `rgba(37, 99, 235, ${(0.32 * finalAlpha).toFixed(3)})`,
          );
          trailGradient.addColorStop(1, 'rgba(37, 99, 235, 0)');
        }

        ctx.strokeStyle = trailGradient;
        ctx.lineWidth = m.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        // Bright soft glowing meteor head
        ctx.fillStyle = isLightFrame
          ? `rgba(2, 132, 199, ${(0.24 * finalAlpha).toFixed(3)})`
          : `rgba(34, 211, 238, ${(0.35 * finalAlpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.width * 3.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isLightFrame
          ? `rgba(37, 99, 235, ${finalAlpha.toFixed(3)})`
          : `rgba(248, 250, 252, ${finalAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.width * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const scheduleNextFrame = () => {
      if (document.hidden || profile.reducedMotion || !canvas.isConnected) {
        rafId = null;
        return;
      }
      // Yield briefly (~12ms) between frames so the compositor remains responsive
      // on software/CPU-only renderers while keeping ~35-40fps ambient motion.
      frameTimerId = window.setTimeout(() => {
        frameTimerId = null;
        if (!document.hidden && !profile.reducedMotion && canvas.isConnected) {
          rafId = window.requestAnimationFrame(tick);
        }
      }, 12);
    };

    const tick = (now: number) => {
      rafId = null;
      if (document.hidden || profile.reducedMotion || !canvas.isConnected) {
        return;
      }
      const rawDt = (now - lastTimestamp) / 1000;
      lastTimestamp = now;
      const dt = Math.min(0.06, Math.max(0.001, rawDt));
      drawFrame(now / 1000, dt);
      scheduleNextFrame();
    };

    const startLoop = () => {
      if (rafId !== null || frameTimerId !== null) {
        return;
      }
      if (profile.reducedMotion) {
        drawFrame(0, 0);
        return;
      }
      lastTimestamp = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (frameTimerId !== null) {
        window.clearTimeout(frameTimerId);
        frameTimerId = null;
      }
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleResize = () => {
      initializeScene();
      drawFrame(performance.now() / 1000, 0);
    };

    const handleScroll = () => {
      currentScrollY = window.scrollY;
      if (profile.reducedMotion) {
        drawFrame(0, 0);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
    };

    const handlePointerLeave = () => {
      pointerX = null;
      pointerY = null;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = () => {
      initializeScene();
      if (profile.reducedMotion) {
        stopLoop();
        drawFrame(0, 0);
      } else {
        startLoop();
      }
    };

    redrawRef.current = (rebuildNebula = false) => {
      if (rebuildNebula) {
        nebulaCache = buildNebulaCache(width, height, themeRef.current);
      }
      drawFrame(performance.now() / 1000, 0);
    };

    initializeScene();
    drawFrame(performance.now() / 1000, 0);
    if (!document.hidden && !profile.reducedMotion) {
      startLoop();
    }

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      redrawRef.current = null;
      stopLoop();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="cyber-galaxy"
      data-theme-mode={theme}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-b transition-colors duration-300 ${
        isLight
          ? 'from-[#F8FAFC] via-[#EFF6FF] to-[#F1F5F9]'
          : 'from-[#050816] via-[#070C1B] to-[#050816]'
      }`}
    >
      <div className="bg-galaxy-nebula absolute inset-0" />
      <canvas
        ref={canvasRef}
        data-testid="cyber-galaxy-canvas"
        className="block h-full w-full"
      />
    </div>
  );
}
