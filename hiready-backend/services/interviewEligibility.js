// Transcript evidence is required, including for historical rows with a saved score.
// Older sessions can lack delivery metrics. Explicitly empty measurements veto a score.
const speech = /[\p{L}\p{N}]/u;
const marker = /^\s*[[(<]?\s*(?:silence|silent|inaudible|no speech(?: detected)?|no response|no answer|music|noise|background noise|unintelligible)\s*[\])>]?\s*[.!?]*\s*$/i;
function answer(turn) {
  return turn?.role === 'user' && typeof turn.text === 'string' &&
    speech.test(turn.text) && !marker.test(turn.text);
}
function eligible(session) {
  const totals = session.metricsJson?.totals;
  return !session.incomplete && !session.integrity?.terminated &&
    (totals?.words === undefined || totals.words > 0) &&
    (totals?.speakingSec === undefined || totals.speakingSec > 0) &&
    Array.isArray(session.conversationLog) && session.conversationLog.some(answer);
}

// Use a PCRE string so MongoDB and JS both accept non-English letters.
function completedFilter() {
  return {
    incomplete: { $ne: true },
    'integrity.terminated': { $ne: true },
    conversationLog: { $elemMatch: { role: 'user', text: { $regex: speech.source, $not: marker } } },
    $and: ['words', 'speakingSec'].map(key => {
      const field = 'metricsJson.totals.' + key;
      return { $or: [{ [field]: { $exists: false } }, { [field]: { $gt: 0 } }] };
    }),
  };
}
function scoredFilter() {
  return { ...completedFilter(), 'analysisJson.overallScore': { $type: 'number', $gte: 0, $lte: 100 } };
}
function publicSession(session) {
  if (!eligible(session)) return { ...session, incomplete: true, analysisJson: null, analyzedAt: null };
  return session;
}
function validAnalysis(a) {
  const score = n => Number.isFinite(n) && n >= 0 && n <= 100;
  return [a?.overallScore,a?.confidenceScore,a?.contentScore].every(score) &&
    ['technicalSkills','communication','problemSolving','confidence'].every(k => score(a.performanceBreakdown?.[k])) &&
    ['technical','communication','leadership','problemSolving','adaptability','teamwork'].every(k => score(a.skillsAssessment?.[k])) &&
    [a.strengths,a.improvements,a.rejectionReasons].every(Array.isArray);
}
// Older assessment attempts may have awarded duration points with no answers.
function visibleSections(rows = []) {
  return rows.map(row => {
    if (row.type !== 'voice-interview' ||
        (!row.meta?.incomplete && row.meta?.conversationTurns > 0 && row.meta?.durationSeconds > 0)) return row;
    const plain = row.toObject ? row.toObject() : row;
    return { ...plain, score: null, maxScore: 0, meta: { incomplete: true } };
  });
}
module.exports = { visibleSections, eligible, completedFilter, scoredFilter, publicSession, validAnalysis, answer };
