const { combineDateTime, toMinutes, rangesOverlap } = require('../utils/timeUtils');

test('rangesOverlap detects overlap', () => {
  const aStart = combineDateTime('2025-10-24','10:00');
  const aEnd = new Date(aStart.getTime() + 10*60000);
  const bStart = combineDateTime('2025-10-24','10:05');
  const bEnd = new Date(bStart.getTime() + 10*60000);

  expect(rangesOverlap(toMinutes(aStart), toMinutes(aEnd), toMinutes(bStart), toMinutes(bEnd))).toBe(true);

  const cStart = combineDateTime('2025-10-24','10:20');
  const cEnd = new Date(cStart.getTime() + 10*60000);
  expect(rangesOverlap(toMinutes(aStart), toMinutes(aEnd), toMinutes(cStart), toMinutes(cEnd))).toBe(false);
});
