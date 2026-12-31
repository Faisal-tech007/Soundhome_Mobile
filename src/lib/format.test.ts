import { clock, naira, parseNaira, parseShowTime, plural, shortNumber, showTime, timeAgo } from './format';

test('numbers', () => {
  expect([940, 4210, 41200, 999_600, 1_200_000, 8_400_000].map(shortNumber)).toEqual(['940', '4,210', '41K', '1M', '1.2M', '8.4M']);
  expect(plural(1, 'play')).toBe('1 play');
  expect(naira(1200000)).toBe('₦12,000');
  expect(naira(210)).toBe('₦2.10');
  expect(naira(-40000000)).toBe('−₦400,000');
  expect(['5,000', '₦99.5', 'abc', '', '1.234'].map(parseNaira)).toEqual([500000, 9950, null, null, null]);
});

test('times', () => {
  expect(clock(184.7)).toBe('3:04');
  expect(showTime('2027-01-29T20:00:00+01:00')).toBe('Fri 29 Jan, 8 pm');
  expect(parseShowTime('29/1/2027', '19:30')).toBe('2027-01-29T18:30:00.000Z');
  expect(parseShowTime('30/2/2027', '19:30')).toBeNull();
  expect(parseShowTime('29/1/2027', '25:00')).toBeNull();
  const now = Date.parse('2027-01-01T12:00:00Z');
  expect(timeAgo('2027-01-01T11:48:00Z', now)).toBe('12 min ago');
  expect(timeAgo('2026-12-31T11:00:00Z', now)).toBe('1 day ago');
});
