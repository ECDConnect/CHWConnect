export interface VisitDto {
  id: string;
  dueDate: string;
  actualVisitDate: string;
  attended: boolean;
  isCancelled: boolean;
  isActive?: boolean;
  startedDate: string;
  plannedVisitDate: string;
  comment?: string;
  orderDate: string;
  clientId?: string;
  linkedVisitId?: string;
  visitType?: {
    description?: string;
    id?: string;
    name?: string;
    normalizedName?: string;
    order: number;
  };
  eventId?: string;
  insertedDate: string;
  updatedDate?: string;
  visitTypeId?: string;
  synced?: boolean;
  visitAnswers?: VisitDataDto[];
}

export interface VisitStatusDto {
  motherVisitsCompletedThisMonth: number;
  childVisitsCompletedThisMonth: number;
  motherVisitsCompletedThisYear: number;
  childVisitsCompletedThisYear: number;
  childDueVisits: number;
  motherDueVisits: number;
  motherOverDueVisits: number;
  lastCompletedVisit?: string;
}

export interface VisitDataStatusDto {
  id: string;
  comment: string;
  color: string;
  type: string;
  section: string;
  isCompleted?: boolean;
  backReferralCompleted?: boolean;
  referralDateCompleted?: string;
  backReferralDateCompleted?: string;
  visitData?: {
    id?: string;
    visitName?: string;
    visitSection?: string;
    question?: string;
    questionAnswer?: string;
  };
}

export interface VisitTypeDto {
  id: string;
  name: string;
  normalizedName: string;
  type: string;
  order: number;
}

export interface VisitDataDto {
  id: string;
  visitId?: string;
  questionAnswer?: string;
  visitName?: string;
  question?: string;
  visitSection?: string;
  synced?: boolean;
  insertedDate?: string;
}
