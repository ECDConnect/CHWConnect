import { VisitDto, VisitTypeDto } from '@ecdlink/core';
import { v4 as uuidv4 } from 'uuid';

export const getVisitDates = (
  infantId: string,
  birthDate: Date,
  visitTypes: VisitTypeDto[]
): VisitDto[] => {
  birthDate.setHours(10);

  // add one day to the birth date for correct calculations
  const birthDateObj = new Date(birthDate);
  const bDay = new Date(birthDateObj);
  bDay.setDate(birthDateObj.getDate() + 1);

  const visitOffsets: Record<string, (date: Date) => Date> = {
    day_3: (date) => date,
    day_7: (date) => addDays(date, 6),
    week_2: (date) => addDays(date, 13),
    week_4: (date) => addDays(date, 27),
    week_7_to_8: (date) => addDays(date, 48),
    '3_months': (date) => addMonths(date, 3, -1),
    '4_months': (date) => addMonths(date, 4, -1),
    '5_months': (date) => addMonths(date, 5, -1),
    '6_months': (date) => addMonths(date, 6, -1),
    '9_months': (date) => addMonths(date, 9, -1),
    '12_months': (date) => addMonths(date, 12, -1),
    '15_months': (date) => addMonths(date, 15, -1),
    '18_months': (date) => addMonths(date, 18, -1),
    '21_months': (date) => addMonths(date, 21, -1),
    '24_months': (date) => addMonths(date, 24, -1),
    '5_years': (date) => addYears(date, 5),
  };

  // Step 1: Calculate planned visit dates
  const plannedVisits = visitTypes.map((visitType) => {
    const calculateDate = visitOffsets[visitType.name];
    if (!calculateDate) {
      throw new Error(`Unknown visit type: ${visitType.name}`);
    }

    return {
      id: uuidv4(),
      dueDate: '',
      actualVisitDate: '',
      attended: false,
      isCancelled: false,
      startedDate: '',
      plannedVisitDate: calculateDate(bDay).toISOString(),
      orderDate: '',
      visitType: visitType,
      insertedDate: new Date().toISOString(),
      clientId: infantId,
      visitAnswers: [],
    };
  });

  // Step 2: Set due dates based on next planned visit
  for (let i = 0; i < plannedVisits.length - 1; i++) {
    const nextVisitDate = new Date(plannedVisits[i + 1].plannedVisitDate);
    const dueDate = addDays(nextVisitDate, -1).toISOString();

    plannedVisits[i].dueDate = dueDate;
    plannedVisits[i].orderDate = dueDate;

    // specific rules apply to second last visit
    if (plannedVisits[i].visitType.name === '24_months') {
      plannedVisits[i].dueDate = plannedVisits[i].plannedVisitDate;
      plannedVisits[i].orderDate = plannedVisits[i].plannedVisitDate;
    }

    // setting values for last visit - 5 years
    if (i === 14) {
      const lastPlannedDate = new Date(plannedVisits[i + 1].plannedVisitDate);
      const lastDueDate = addDays(lastPlannedDate, -1).toISOString();
      plannedVisits[i + 1].dueDate = lastDueDate;
      plannedVisits[i + 1].orderDate = lastDueDate;
    }
  }

  return plannedVisits;
};

// Helpers
const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const addMonths = (date: Date, months: number, adjustDays = 0): Date => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  result.setDate(result.getDate() + adjustDays);
  return result;
};

const addYears = (date: Date, years: number): Date => {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() + years);
  return result;
};
