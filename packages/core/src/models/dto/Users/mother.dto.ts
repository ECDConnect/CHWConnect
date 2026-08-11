import { EntityBase } from '../entity-base';
import { SiteAddressDto } from '../SiteAddress/site-address.dto';
import { UserDto } from './user.dto';
import {} from '../StaticData/education-level.dto';
import { HealthCareWorkerDto } from './health-care-worker.dto';
import { VisitDto } from '../Visit';
import { EventRecordDto } from '../Visit/event-record.dto';

export interface MotherDto extends EntityBase {
  user?: UserDto;
  firstName?: string;
  surname?: string;
  userId?: string;
  siteAddress?: SiteAddressDto;
  siteAddressId?: string;
  healthCareWorker?: HealthCareWorkerDto;
  healthCareWorkerId?: string;
  documents?: string;
  age?: string;
  expectedDateOfDelivery?: Date | string;
  phoneNumber?: string;
  whatsAppNumber?: string;
  linkedInfantId?: string;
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
  visits?: VisitDto[];
  visitInfo?: {
    nextVisitDate?: string;
    firstVisitCompleted?: boolean;
  };
  eventRecord?: EventRecordDto;
  linkedCaregiverId?: string;
  isNew?: boolean;
}
