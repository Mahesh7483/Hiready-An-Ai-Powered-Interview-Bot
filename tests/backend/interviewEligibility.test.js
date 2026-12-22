const assert = require('node:assert/strict');
const { eligible, publicSession, validAnalysis, visibleSections } = require('../../hiready-backend/services/interviewEligibility');
const question = { role: 'interviewer', text: 'What feature have you built lately?' };
const spoken = { conversationLog: [question, { role: 'user', text: 'I built a dashboard.' }] };
test('old silent score cannot leak into history', () => {
  const old = { conversationLog: [question], analysisJson: {overallScore: 75}, analyzedAt: new Date() };
  assert.equal(eligible(old), false);
  const item = publicSession(old);
  assert.equal(item.incomplete, true);
  assert.equal(item.analysisJson, null);
  assert.equal(item.analyzedAt, null);
  assert.equal(old.analysisJson.overallScore, 75);
});
test('placeholder turns are not answers', () => {
  for (const text of [' ', '...', '[silence]', '(inaudible)', 'No speech detected.', '[Music]']) {
    assert.equal(eligible({conversationLog: [question, {role: 'user', text}]}), false);
  }
});
test('explicitly empty metrics, abandoned and terminated sessions veto answers', () => {
  for (const totals of [{words: 0}, {speakingSec: 0}]) {
    assert.equal(eligible({...spoken, metricsJson: {totals}}), false);
  }
  assert.equal(eligible({...spoken, incomplete: true}), false);
  assert.equal(eligible({...spoken, integrity: {terminated: true}}), false);
});
test('real answers remain eligible, including legacy and non-English entries', () => {
  assert.equal(eligible(spoken), true);
  assert.equal(eligible({...spoken, metricsJson: {totals: {words: 4, speakingSec: 2}}}), true);
  assert.equal(eligible({conversationLog: [{role: 'user', text: 'ನಮಸ್ಕಾರ'}]}), true);
  assert.equal(validAnalysis({overallScore: 75}), false);
});
test('stale duration points have no weight in a mixed assessment', () => {
  const coding = {type: 'coding', score: 0, maxScore: 10};
  const voice = {type: 'voice-interview', score: 7, maxScore: 10, meta: {conversationTurns: 0, durationSeconds: 500}};
  const [first, second] = visibleSections([coding, voice]);
  assert.equal(first, coding);
  assert.equal(second.score, null);
  assert.equal(second.maxScore, 0);
});
