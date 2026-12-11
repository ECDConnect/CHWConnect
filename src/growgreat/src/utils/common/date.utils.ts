import {
  addDays,
  getDayOfYear,
  getYear,
  intervalToDuration,
  isBefore,
  isSameDay,
} from 'date-fns';

export const getDatesForRange = (
  startDate: number | Date,
  endDate: number | Date
): Date[] => {
  let now = startDate,
    dates: Date[] = [];

  while (isBefore(now, endDate) || isSameDay(now, endDate)) {
    dates.push(new Date(now));
    now = addDays(now, 1);
  }
  return dates;
};

export const isDayInThePast = (dateToCompare: Date, date: Date) => {
  const [dateToCompareDayOfYear, dateDayOfyear, dateToCompareYear, dateYear] = [
    getDayOfYear(dateToCompare),
    getDayOfYear(date),
    getYear(dateToCompare),
    getYear(date),
  ];

  return (
    dateToCompareDayOfYear < dateDayOfyear && dateToCompareYear <= dateYear
  );
};

export const calculateFullAge = (dob: Date) => {
  const { years, months, days } = intervalToDuration({
    start: dob,
    end: new Date(),
  });
  return { years: years ?? 0, months: months ?? 0, days: days ?? 0 };
};
