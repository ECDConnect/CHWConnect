export interface UserInfoDto {
  userId?: string;
  clickedVisitTab?: boolean;
  clickedProgressTab?: boolean;
  clickedReferralsTab?: boolean;
  clickedContactTab?: boolean;
  statusInfo?: {
    icon?: string;
    color?: string;
    notes?: string;
    subject?: string;
  };
  visitInfo?: {
    nextVisitDate?: string;
    firstVisitCompleted?: boolean;
    completed24MonthVisits?: boolean;
    missedVisits?: number;
    hasAnsweredNoToCSGReceiving?: boolean;
  };
}
