import { isValidReportDateRange, mapReportDateRangeToRequest } from '../dateMapping';

describe('dateMapping', () => {
  describe('isValidReportDateRange', () => {
    it('returns true when both dates are provided in the correct order', () => {
      expect(
        isValidReportDateRange({
          startDate: '2026-07-01',
          endDate: '2026-07-31',
        }),
      ).toBe(true);
    });

    it('returns true when start and end dates are the same', () => {
      expect(
        isValidReportDateRange({
          startDate: '2026-07-15',
          endDate: '2026-07-15',
        }),
      ).toBe(true);
    });

    it('returns false when start date is after end date', () => {
      expect(
        isValidReportDateRange({
          startDate: '2026-07-31',
          endDate: '2026-07-01',
        }),
      ).toBe(false);
    });

    it('returns true when both dates are absent', () => {
      expect(
        isValidReportDateRange({
          startDate: null,
          endDate: null,
        }),
      ).toBe(true);
    });

    it('returns true when only start date is provided', () => {
      expect(
        isValidReportDateRange({
          startDate: '2026-07-01',
          endDate: null,
        }),
      ).toBe(true);
    });

    it('returns true when only end date is provided', () => {
      expect(
        isValidReportDateRange({
          startDate: null,
          endDate: '2026-07-31',
        }),
      ).toBe(true);
    });
  });

  describe('mapReportDateRangeToRequest', () => {
    it('maps both dates to API format', () => {
      expect(
        mapReportDateRangeToRequest({
          startDate: '2026-07-01',
          endDate: '2026-07-31',
        }),
      ).toEqual({
        startDate: '2026-07-01',
        endDate: '2026-07-31',
      });
    });

    it('maps only start date', () => {
      expect(
        mapReportDateRangeToRequest({
          startDate: '2026-07-01',
          endDate: null,
        }),
      ).toEqual({
        startDate: '2026-07-01',
      });
    });

    it('maps only end date', () => {
      expect(
        mapReportDateRangeToRequest({
          startDate: null,
          endDate: '2026-07-31',
        }),
      ).toEqual({
        endDate: '2026-07-31',
      });
    });

    it('returns an empty object when no dates are selected', () => {
      expect(
        mapReportDateRangeToRequest({
          startDate: null,
          endDate: null,
        }),
      ).toEqual({});
    });

    it('throws when start date is after end date', () => {
      expect(() =>
        mapReportDateRangeToRequest({
          startDate: '2026-07-31',
          endDate: '2026-07-01',
        }),
      ).toThrow('Report start date cannot be after end date');
    });
  });
});
