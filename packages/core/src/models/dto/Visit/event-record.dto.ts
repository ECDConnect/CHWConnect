export interface EventRecordDto {
  id?: string;
  eventRecordTypeId?: string;
  eventRecordTypeName?: string;
  notes?: string;
  motherId?: string;
  infantId?: string;
  synced?: boolean;
  isActive?: boolean;
  insertedDate?: Date | string;
  eventRecordType?: EventRecordTypeDto;
}

export type EventRecordTypeDto = {
  id: string;
  name?: string;
};
