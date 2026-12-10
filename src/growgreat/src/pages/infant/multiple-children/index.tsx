import { useSelector } from 'react-redux';
import { useHistory, useParams } from 'react-router';
import {
  AlertSeverityType,
  BannerWrapper,
  StackedList,
  Typography,
  UserAlertListDataItem,
} from '@ecdlink/ui';
import { RootState } from '@/store/types';
import {
  getInfantById,
  getInfantsByCaregiverIdSelector,
} from '@/store/infant/infant.selectors';
import { useCallback, useMemo } from 'react';
import ROUTES from '@/routes/routes';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import InfantSvg from '@/assets/infant.svg';
import Pregnant from '@/assets/pregnant.svg';
import { useClientProfileDialog } from '@/pages/client/clients-tab/client-list';
import { InfantDto, MotherDto, getAvatarColor } from '@ecdlink/core';
import { getMotherByCaregiverIdSelector } from '@/store/mother/mother.selectors';

export const MultipleChildren: React.FC<
  React.PropsWithChildren<unknown>
> = () => {
  const { infantId, caregiverId } = useParams<{
    infantId: string;
    caregiverId: string;
  }>();

  const history = useHistory();
  const { isOnline } = useOnlineStatus();

  const profileDialog = useClientProfileDialog();

  const infant = useSelector((state: RootState) =>
    getInfantById(state, infantId)
  );

  const caregiverInfants = useSelector((state: RootState) =>
    getInfantsByCaregiverIdSelector(state, caregiverId || '')
  );

  const caregiverMother = useSelector((state: RootState) =>
    getMotherByCaregiverIdSelector(state, caregiverId || '')
  );

  const infantCaregiver = useMemo(
    () => infant?.caregiver || infant?.mother?.user,
    [infant]
  );
  const caregiverName = useMemo(() => infantCaregiver?.firstName, [infant]);

  const goBack = useCallback(() => {
    history.push(ROUTES.CLIENTS.ROOT);
  }, [history]);

  const infantsList: UserAlertListDataItem[] = !!caregiverInfants?.length
    ? caregiverInfants?.map((infant) => ({
        icon: InfantSvg,
        title: `${infant?.firstName || infant?.user?.firstName!}`,
        subTitle: infant?.statusInfo?.subject || 'No visit',
        switchTextStyles: true,
        alertSeverity:
          (infant?.statusInfo?.color?.toLocaleLowerCase() as AlertSeverityType) ||
          'none',
        alertSeverityNoneIcon: 'CalendarIcon',
        alertSeverityNoneColor: 'black',
        avatarColor: getAvatarColor('chwconnect') || '',
        onActionClick: () =>
          profileDialog({ client: infant as InfantDto, clientType: 'infant' }),
      }))
    : [];

  const mother: UserAlertListDataItem[] = !!caregiverMother
    ? [caregiverMother]?.map((mother) => ({
        icon: Pregnant,
        title: String(mother?.user?.firstName),
        subTitle: String(mother?.statusInfo?.subject),
        switchTextStyles: true,
        alertSeverity:
          (mother?.statusInfo?.color?.toLocaleLowerCase() as AlertSeverityType) ||
          'none',
        alertSeverityNoneIcon: 'CalendarIcon',
        alertSeverityNoneColor: 'black',
        avatarColor: getAvatarColor('chwconnect') || '',
        onActionClick: () =>
          profileDialog({ client: mother as MotherDto, clientType: 'mother' }),
      }))
    : [];

  return (
    <BannerWrapper
      size="medium"
      renderBorder
      onBack={goBack}
      title={`${caregiverName} & family`}
      backgroundColour="white"
      displayOffline={!isOnline}
      displayHelp
      className="p-4"
    >
      <Typography
        type="h2"
        text={`${caregiverName} & family`}
        className="mb-6"
      />
      <Typography
        type="h4"
        text="Tap a profile below to see information about each client or record a visit."
        className="mb-4"
      />
      <StackedList
        className="flex flex-col gap-2"
        listItems={[...infantsList, ...mother]}
        type={'UserAlertList'}
      />
    </BannerWrapper>
  );
};
