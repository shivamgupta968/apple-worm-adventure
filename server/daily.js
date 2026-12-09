export const DAILY_REWARD_COINS = 20;

export function getDailyChallengeStatus({ userId, sessions = [], claims = [], now = new Date() }) {
  const day = now.toISOString().slice(0, 10);
  const completedToday = sessions.some(session =>
    session.userId === userId &&
    session.status === 'COMPLETED' &&
    typeof session.completedAt === 'string' &&
    session.completedAt.slice(0, 10) === day
  );
  const claimed = claims.some(claim => claim.userId === userId && claim.day === day);
  return {
    day,
    title: 'Daily Apple Run',
    description: 'Complete any level today',
    reward: DAILY_REWARD_COINS,
    completedToday,
    claimed,
    canClaim: completedToday && !claimed
  };
}
