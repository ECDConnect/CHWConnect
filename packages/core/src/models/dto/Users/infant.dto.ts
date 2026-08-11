import { EntityBase } from '../entity-base';
import { UserDto } from './user.dto';
import {} from '../StaticData/education-level.dto';
import { CaregiverDto } from './care-giver.dto';
import { HealthCareWorkerDto } from './health-care-worker.dto';
import { GenderDto } from '../StaticData';
import { MotherDto } from './mother.dto';
import { EventRecordDto, VisitDto } from '../Visit';

export interface InfantDto extends EntityBase {
  user?: UserDto;
  userId?: string;
  caregiverId?: string;
  caregiver?: CaregiverDto;
  mother?: MotherDto;
  siteAddress?: string;
  siteAddressId?: string;
  healthCareWorker?: HealthCareWorkerDto;
  healthCareWorkerId?: string;
  documents?: string;
  dateOfBirth?: Date | string;
  firstName?: string;
  genderId?: string;
  weightAtBirth?: number;
  lengthAtBirth?: number;
  gender?: GenderDto;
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
  synced?: boolean;
  isNew?: boolean;
  visits?: VisitDto[];
  visitInfo?: {
    completed24MonthVisits?: boolean;
    nextVisitDate?: string;
    firstVisitCompleted?: boolean;
    missedVisits?: number;
    hasAnsweredNoToCSGReceiving?: boolean;
  };
  eventRecords?: EventRecordDto[];
}
