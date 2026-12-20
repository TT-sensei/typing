import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS } from '../src/data.js';
import { MONSTER_POOLS } from '../src/monster-data.js';
import { makeQuestion, typeKey } from '../src/romaji.js';

test('ことばは各レベル50語、合計150語で重複しない', () => {
  assert.equal(WORDS.length, 150);
  assert.equal(new Set(WORDS.map(w => w.kana)).size, 150);
  for (const level of ['easy', 'normal', 'hard']) {
    assert.equal(WORDS.filter(w => w.level === level).length, 50);
  }
  assert.ok(WORDS.every(w => w.theme));
});

test('ことば150語は表示ローマ字と別つづりで入力できる', () => {
  for (const word of WORDS) {
    const q = makeQuestion(word.kana);
    assert.ok(q.display, word.kana);
    assert.ok(q.accepts.includes(q.display), `${word.kana}: ${q.display}`);
    let typed = '';
    let complete = false;
    for (const key of q.display) {
      const result = typeKey(q, typed, key);
      assert.equal(result.ok, true, `${word.kana}: ${q.display} / ${typed}+${key}`);
      typed = result.value;
      complete = result.complete;
    }
    assert.equal(complete, true, word.kana);
  }
  const alternate = makeQuestion('しんぶん');
  assert.ok(alternate.accepts.includes('sinbunn'));
  const sokuon = makeQuestion('がっこう');
  assert.ok(sokuon.accepts.includes('gakkou'));
  const longVowel = makeQuestion('かれー');
  assert.ok(longVowel.accepts.includes('karee'));
});

test('ナビアンはグループ5を含めて224体で重複しない', () => {
  const all = Object.values(MONSTER_POOLS).flatMap(group => Object.values(group).flat());
  assert.equal(all.length, 224);
  assert.equal(new Set(all).size, 224);
  assert.equal(MONSTER_POOLS[5].zako.length, 22);
  assert.equal(MONSTER_POOLS[5].evolved.length, 22);
});
