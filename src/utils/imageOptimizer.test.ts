import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateTargetDimensions,
  detectImageFormatFromBuffer,
  estimateDataUrlBytes,
  formatFileSize,
} from './imageOptimizer';

test('calculateTargetDimensions preserves aspect ratio and avoids upscaling', () => {
  assert.deepEqual(calculateTargetDimensions(800, 600, 1600), {
    width: 800,
    height: 600,
  });
  assert.deepEqual(calculateTargetDimensions(3200, 2400, 1600), {
    width: 1600,
    height: 1200,
  });
  assert.deepEqual(calculateTargetDimensions(1500, 3000, 1200), {
    width: 600,
    height: 1200,
  });
});

test('detectImageFormatFromBuffer validates PNG, JPEG, and WebP magic bytes and rejects unknown data', () => {
  const pngHeader = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0,
  ]);
  const jpgHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const webpHeader = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50,
  ]);
  const svgBytes = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

  assert.equal(detectImageFormatFromBuffer(pngHeader), 'png');
  assert.equal(detectImageFormatFromBuffer(jpgHeader), 'jpg');
  assert.equal(detectImageFormatFromBuffer(webpHeader), 'webp');
  assert.equal(detectImageFormatFromBuffer(svgBytes), null);
});

test('formatFileSize and estimateDataUrlBytes return accurate readable results', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
  const bytes = estimateDataUrlBytes('data:image/png;base64,QUJDRA==');
  assert.equal(bytes, 4);
});
