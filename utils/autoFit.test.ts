import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAutoFitFontSize } from './autoFit';

test('computeAutoFitFontSize keeps max font size when content fits', () => {
    assert.equal(computeAutoFitFontSize(200, 120, 20, 10), 20);
    assert.equal(computeAutoFitFontSize(200, 200, 20, 10), 20);
});

test('computeAutoFitFontSize shrinks proportionally when content overflows', () => {
    assert.equal(computeAutoFitFontSize(100, 200, 24, 10), 12);
    assert.equal(computeAutoFitFontSize(100, 150, 24, 10), 16);
});

test('computeAutoFitFontSize respects minimum font size floor and bad inputs', () => {
    assert.equal(computeAutoFitFontSize(50, 500, 24, 10), 10);
    assert.equal(computeAutoFitFontSize(0, 200, 20, 10), 20);
    assert.equal(computeAutoFitFontSize(200, 0, 20, 10), 20);
    assert.equal(computeAutoFitFontSize(Number.NaN, 100, 18, 10), 18);
});
