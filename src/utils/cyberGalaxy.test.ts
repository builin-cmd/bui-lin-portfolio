import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeMouseProximityGlow,
  computeSectionAtmosphere,
  createCyberDust,
  createNetworkNodes,
  createStarfield,
  getGalaxyQualityProfile,
  spawnShootingStar,
} from './cyberGalaxy';

test('getGalaxyQualityProfile scales particle counts across desktop, tablet, mobile, and reducedMotion', () => {
  const desktop = getGalaxyQualityProfile(1440, false);
  const tablet = getGalaxyQualityProfile(768, false);
  const mobile = getGalaxyQualityProfile(390, false);
  const reduced = getGalaxyQualityProfile(1440, true);

  assert.equal(desktop.tier, 'desktop');
  assert.equal(tablet.tier, 'tablet');
  assert.equal(mobile.tier, 'mobile');

  assert.ok(desktop.starCount > tablet.starCount);
  assert.ok(tablet.starCount > mobile.starCount);
  assert.ok(desktop.nodeCount > mobile.nodeCount);
  assert.ok(desktop.meteorMinIntervalMs >= 3000 && desktop.meteorMaxIntervalMs <= 7500);
  assert.equal(reduced.maxConcurrentMeteors, 0);
});

test('createStarfield, createCyberDust, and createNetworkNodes produce bounded particles within viewport', () => {
  const stars = createStarfield(1280, 720, 60);
  const dust = createCyberDust(1280, 720, 15);
  const nodes = createNetworkNodes(1280, 720, 12);

  assert.equal(stars.length, 60);
  assert.equal(dust.length, 15);
  assert.equal(nodes.length, 12);

  for (const star of stars) {
    assert.ok(star.x >= 0 && star.x <= 1280);
    assert.ok(star.y >= 0 && star.y <= 720);
    assert.ok(star.baseAlpha > 0 && star.baseAlpha <= 1);
  }
});

test('spawnShootingStar initializes diagonal motion with positive lifespan and trail', () => {
  const meteor = spawnShootingStar(1440, 900, () => 0.4);
  assert.ok(meteor.vx > 0 && meteor.vy > 0);
  assert.ok(meteor.length > 100);
  assert.ok(meteor.maxLife >= 0.7);
  assert.equal(meteor.life, 0);
});

test('computeSectionAtmosphere prioritizes meteors in Hero and boosts network mid-page', () => {
  const hero = computeSectionAtmosphere(0, 900);
  const skills = computeSectionAtmosphere(1700, 900);
  const footer = computeSectionAtmosphere(5600, 900);

  assert.ok(hero.meteorProbabilityMultiplier > skills.meteorProbabilityMultiplier);
  assert.ok(skills.networkVisibility > hero.networkVisibility);
  assert.ok(skills.networkVisibility > footer.networkVisibility);
});

test('computeMouseProximityGlow returns 1 at cursor center, decays smoothly, and returns 0 outside radius', () => {
  assert.equal(computeMouseProximityGlow(100, 100, 100, 100, 150), 1);
  assert.equal(computeMouseProximityGlow(300, 100, 100, 100, 150), 0);
  assert.equal(computeMouseProximityGlow(100, 100, null, null, 150), 0);
  const mid = computeMouseProximityGlow(175, 100, 100, 100, 150);
  assert.ok(mid > 0.2 && mid < 0.3);
});
