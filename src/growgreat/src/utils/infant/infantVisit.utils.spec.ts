import { VisitTypeDto } from '@ecdlink/core';
import { getVisitDates } from './infantVisit.utils';

const visitType = (name: string, order: number): VisitTypeDto => ({
  id: name,
  name,
  normalizedName: name,
  type: 'child',
  order,
});

const ACTIVE_CHILD_VISIT_TYPES: VisitTypeDto[] = [
  'day_3',
  'day_7',
  'week_2',
  'week_4',
  'week_7_to_8',
  '3_months',
  '4_months',
  '5_months',
  '6_months',
  '9_months',
  '12_months',
  '15_months',
  '18_months',
  '21_months',
  '24_months',
].map((name, index) => visitType(name, index + 1));

const expected24MonthDate = (birthDate: Date): Date => {
  const result = new Date(birthDate);
  result.setHours(10);
  result.setDate(result.getDate() + 1);
  result.setMonth(result.getMonth() + 24);
  result.setDate(result.getDate() - 1);
  return result;
};

describe('getVisitDates', () => {
  it('sets planned, due, and order dates for the 24 months visit when it is last', () => {
    const birthDate = new Date(2024, 7, 13);
    const visits = getVisitDates(
      'infant-1',
      birthDate,
      ACTIVE_CHILD_VISIT_TYPES
    );

    const visit24 = visits.find(
      (visit) => visit.visitType?.name === '24_months'
    );

    expect(visit24).toBeDefined();
    expect(visit24?.plannedVisitDate).toBe(
      expected24MonthDate(birthDate).toISOString()
    );
    expect(visit24?.dueDate).toBe(visit24?.plannedVisitDate);
    expect(visit24?.orderDate).toBe(visit24?.plannedVisitDate);
  });

  it('still sets 21 months due date from the 24 months planned date', () => {
    const birthDate = new Date(2024, 7, 13);
    const visits = getVisitDates(
      'infant-1',
      birthDate,
      ACTIVE_CHILD_VISIT_TYPES
    );

    const visit21 = visits.find(
      (visit) => visit.visitType?.name === '21_months'
    );
    const visit24 = visits.find(
      (visit) => visit.visitType?.name === '24_months'
    );
    const expectedDue = new Date(visit24!.plannedVisitDate);
    expectedDue.setDate(expectedDue.getDate() - 1);

    expect(visit21?.dueDate).toBe(expectedDue.toISOString());
    expect(visit21?.orderDate).toBe(expectedDue.toISOString());
  });

  it('keeps 24 months dates when a deactivated 5 years type is still present', () => {
    const birthDate = new Date(2024, 7, 13);
    const visitTypes = [...ACTIVE_CHILD_VISIT_TYPES, visitType('5_years', 16)];
    const visits = getVisitDates('infant-1', birthDate, visitTypes);

    const visit24 = visits.find(
      (visit) => visit.visitType?.name === '24_months'
    );
    const visit5Years = visits.find(
      (visit) => visit.visitType?.name === '5_years'
    );
    const expected5YearDue = new Date(visit5Years!.plannedVisitDate);
    expected5YearDue.setDate(expected5YearDue.getDate() - 1);

    expect(visit24?.plannedVisitDate).toBe(
      expected24MonthDate(birthDate).toISOString()
    );
    expect(visit24?.dueDate).toBe(visit24?.plannedVisitDate);
    expect(visit5Years?.dueDate).toBe(expected5YearDue.toISOString());
  });
});
