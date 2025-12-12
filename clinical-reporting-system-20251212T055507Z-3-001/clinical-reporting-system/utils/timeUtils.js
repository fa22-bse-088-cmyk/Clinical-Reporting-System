function combineDateTime(dateStr, timeStr) {
  const [y,m,d] = dateStr.split('-').map(Number);
  const [hh,mm] = timeStr.split(':').map(Number);
  return new Date(y, m-1, d, hh, mm, 0, 0);
}
function toMinutes(dt) { return Math.floor(dt.getTime()/60000); }
function rangesOverlap(s1,e1,s2,e2) { return s1 < e2 && s2 < e1; }
module.exports = { combineDateTime, toMinutes, rangesOverlap };
