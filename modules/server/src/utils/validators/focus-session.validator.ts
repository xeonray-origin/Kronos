import * as z from 'zod';
import Validator from './validator';

const MAX_RANGE_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;
const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;

export const parseRangeBoundary = (value: string, endOfDay = false): Date => {
  const date = new Date(value);
  if (endOfDay && dateOnlyPattern.test(value)) return new Date(date.getTime() + DAY_MS - 1);
  return date;
};

const isoDate = (field: string) =>
  z
    .string(`${field} is required`)
    .refine(
      (value) =>
        (dateOnlyPattern.test(value) ||
          z.iso.datetime({ offset: true }).safeParse(value).success) &&
        !Number.isNaN(new Date(value).getTime()),
      `${field} must be an ISO 8601 date`,
    );

const focusSessionRangeSchema = z
  .object({ from: isoDate('from'), to: isoDate('to') })
  .superRefine(({ from, to }, ctx) => {
    const start = parseRangeBoundary(from).getTime();
    const end = parseRangeBoundary(to, true).getTime();
    if (Number.isNaN(start) || Number.isNaN(end)) return;
    if (end < start) {
      ctx.addIssue({ code: 'custom', message: 'from must not be after to' });
    } else if (end - start > MAX_RANGE_DAYS * DAY_MS) {
      ctx.addIssue({ code: 'custom', message: `Range must not exceed ${MAX_RANGE_DAYS} days` });
    }
  });

export const focusSessionRangeValidator = new Validator(focusSessionRangeSchema);
