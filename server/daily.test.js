import test from 'node:test';
import assert from 'node:assert/strict';
import { getDailyChallengeStatus, DAILY_REWARD_COINS } from './daily.js';

const now = new Date('2026-12-09T10:00:00.000Z');

test('daily challenge unlocks after a level is completed on the current UTC day', () => {
  const status = getDailyChallengeStatus({
    userId: 'player-1',
    sessions: [{ userId: 'player-1', status: 'COMPLETED', completedAt: '2026-12-09T09:00:00.000Z' }],
    now
  });
  assert.equal(status.completedToday, true);
  assert.equal(status.canClaim, true);
  assert.equal(status.reward, DAILY_REWARD_COINS);
});

test('daily challenge ignores another player and levels completed on previous days', () => {
  const status = getDailyChallengeStatus({
    userId: 'player-1',
    sessions: [
      { userId: 'player-2', status: 'COMPLETED', completedAt: '2026-12-09T09:00:00.000Z' },
      { userId: 'player-1', status: 'COMPLETED', completedAt: '2026-12-08T23:59:00.000Z' }
    ],
    now
  });
  assert.equal(status.completedToday, false);
  assert.equal(status.canClaim, false);
});

test('daily challenge can only be claimed once per UTC day', () => {
  const status = getDailyChallengeStatus({
    userId: 'player-1',
    sessions: [{ userId: 'player-1', status: 'COMPLETED', completedAt: '2026-12-09T09:00:00.000Z' }],
    claims: [{ userId: 'player-1', day: '2026-12-09' }],
    now
  });
  assert.equal(status.claimed, true);
  assert.equal(status.canClaim, false);
});
