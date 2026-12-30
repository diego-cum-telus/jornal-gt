const test = require('node:test');
const assert = require('node:assert/strict');
const { visibleJobs } = require('./logic');

test('should return all jobs for tab 0 with "Todas" area', () => {
  const seed = [{ zone: 'A' }, { zone: 'B' }, { zone: 'C' }];
  const result = visibleJobs(seed, 0, 'Todas', [], []);
  assert.deepStrictEqual(result, [0, 1, 2]);
});

test('should filter by area for tab 0', () => {
  const seed = [{ zone: 'A' }, { zone: 'B' }, { zone: 'C' }];
  const result = visibleJobs(seed, 0, 'B', [], []);
  assert.deepStrictEqual(result, [1]);
});

test('should return saved jobs for tab 1', () => {
  const seed = [{ zone: 'A' }, { zone: 'B' }, { zone: 'C' }];
  const result = visibleJobs(seed, 1, 'Todas', [0, 2], []);
  assert.deepStrictEqual(result, [0, 2]);
});

test('should return drafts for tab 2', () => {
  const seed = [{ zone: 'A' }, { zone: 'B' }, { zone: 'C' }];
  const drafts = [false, true, false];
  const result = visibleJobs(seed, 2, 'Todas', [], drafts);
  assert.deepStrictEqual(result, [1]);
});
