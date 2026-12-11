import { Button, Card, LoadingSpinner, Typography } from '@ecdlink/ui';
import {
  ExclamationIcon,
  InformationCircleIcon,
  StarIcon,
} from '@heroicons/react/solid';
import { useCallback } from 'react';
import { useHistory } from 'react-router';
import ROUTES from '../../routes/app.routes-constants';
import {
  MessageActionConfig,
  MessageStatusConstants,
  NotificationsCTAText,
} from './notifications-messages.types';
import { useMutation, useQuery } from '@apollo/client';
import {
  DisableNotification,
  GetClinicById,
  GetPortalHealthCareWorkerById,
  MarkAsReadNotification,
  PortalUsersHcwModel,
  PortalUsersTlModel,
  TeamLeadById,
} from '@ecdlink/graphql';
import { classNames } from '../../pages/users/components/users';
import { useUserRole } from '../../hooks/useUserRole';
import { ClinicsRouteState } from '../../pages/clinics/main-view/admin-view/clinics.types';
import { ClinicDto } from '@ecdlink/core';
import { HealthCareWorkerOptedOutRouteState } from '../../pages/health-care-worker/health-care-worker-opted-out/types';
import { UsersRouteRedirectTypeEnum } from '../../pages/view-user/view-user.types';

interface NotificationsMessagesProps {
  title: string;
  date: string;
  subject: string;
  statusColor: string;
  ctaText: string;
  action?: string;
  cTA: string;
  readDate?: string;
  id: string;
  relatedToUserId?: string;
  className?: string;
  refetchNotification: () => void;
}

export const NotificationsMessages: React.FC<
  React.PropsWithChildren<NotificationsMessagesProps>
> = ({
  title,
  date,
  subject,
  statusColor,
  ctaText,
  action,
  cTA,
  readDate,
  id,
  /*
   * Note from Matthew regarding the relatedToUserId prop:
   * Don't use the relatedToUserId field anymore, we need to replace it with the relatedEntities list
   */
  relatedToUserId,
  className,
  refetchNotification,
}) => {
  const history = useHistory();

  const { isTeamLead } = useUserRole();

  const [markAsRead] = useMutation(MarkAsReadNotification);

  const [disableNotification, { loading: loadingDisableNotification }] =
    useMutation(DisableNotification);

  const actionJson = JSON.parse(action || '{}');

  const healthCareWorkerId = actionJson?.state?.healthCareWorkerId;
  const clinicId = actionJson?.state?.clinicId;
  const teamLeadId = actionJson?.state?.teamLeadId;

  const { data: clinicData, loading: loadingClinicsData } = useQuery<{
    GetClinicById: ClinicDto;
  }>(GetClinicById, {
    variables: {
      id: clinicId || relatedToUserId,
    },
    fetchPolicy: 'cache-and-network',
    skip: (!relatedToUserId && !clinicId) || !!healthCareWorkerId,
  });
  const { data: teamLeadData, loading: loadingTeamLeadData } = useQuery<{
    teamLeadById: PortalUsersTlModel;
  }>(TeamLeadById, {
    variables: {
      teamLeadUserId: teamLeadId,
    },
    fetchPolicy: 'cache-and-network',
    skip: !teamLeadId,
  });
  const { data: hcwData, loading: loadingHcwData } = useQuery<{
    portalHealthCareWorkersById: PortalUsersHcwModel;
  }>(GetPortalHealthCareWorkerById, {
    variables: {
      healthCareWorkerId: healthCareWorkerId,
    },
    fetchPolicy: 'network-only',
    skip: !healthCareWorkerId,
  });

  const targetClinic = clinicData?.GetClinicById;
  const targetHcw = hcwData?.portalHealthCareWorkersById;
  const targetTeamLead = teamLeadData?.teamLeadById;

  const dontMarkAsRead = [NotificationsCTAText.ContactCHW].includes(
    cTA as NotificationsCTAText
  );

  // cTA for duplicate-mother/child-added and no-meeting-report-submitted-for-clinic notifications
  // has its [[CHWFullName]]/[[TeamLeadName]] placeholder substituted server-side with the actual
  // name, so it never matches the literal NotificationsCTAText enum value - fall back to checking
  // for healthCareWorkerId/teamLeadId, which are only set on these notifications' action state.
  const isToShowDismissButton =
    !isTeamLead &&
    (!!healthCareWorkerId ||
      !!teamLeadId ||
      [
        NotificationsCTAText.DuplicateClientPregnantMom,
        NotificationsCTAText.DuplicateClientChild,
        NotificationsCTAText.AdminNextMonthTLMeetingTopic,
        NotificationsCTAText.NoMeetingReportClinic,
        NotificationsCTAText.CHWsOptedOut,
        NotificationsCTAText.DownloadStatsReport,
      ].includes(cTA as NotificationsCTAText));

  const handleIcon = (type: string) => {
    switch (type) {
      case MessageStatusConstants.Amber:
        return (
          <ExclamationIcon className="bg-alertMain h-12 w-12 rounded-full p-3 text-white" />
        );
      case MessageStatusConstants.Blue:
        return (
          <InformationCircleIcon className="bg-infoMain h-12 w-12 rounded-full p-3 text-white" />
        );
      case MessageStatusConstants.Red:
        return (
          <InformationCircleIcon className="bg-errorMain h-12 w-12 rounded-full p-3 text-white" />
        );
      default:
        return (
          <StarIcon className="bg-successMain h-12 w-12 rounded-full p-3 text-white" />
        );
    }
  };

  const goToTargetChw = useCallback(() => {
    history.push({
      pathname: ROUTES.VIEW_USERS,
      state: {
        component: UsersRouteRedirectTypeEnum.chw,
        userId: targetHcw?.user?.id,
        clinicId: targetHcw?.clinicId,
        hcwId: targetHcw?.id,
        isRegistered: targetHcw?.isRegistered,
        connectUsage: targetHcw?.user?.connectUsage,
        connectUsageColor: targetHcw?.user?.connectUsageColor,
      },
    });
  }, [history, targetHcw]);

  const goToTargetTeamLead = useCallback(() => {
    history.push({
      pathname: ROUTES.VIEW_USERS,
      state: {
        component: UsersRouteRedirectTypeEnum.teamLeads,
        userId: targetTeamLead?.user?.id,
        teamLeadId: targetTeamLead?.id,
        connectUsage: targetTeamLead?.user?.connectUsage,
        isRegistered: targetTeamLead?.isRegistered,
        clinicIds: targetTeamLead?.clinicIds,
        connectUsageColor: targetTeamLead?.user?.connectUsageColor,
      },
    });
  }, [history, targetTeamLead]);

  const handleRedirectURL = useCallback(
    (value: string) => {
      // TODO: Add more switch cases accordingly with the BE types
      switch (value) {
        case NotificationsCTAText.AddMeetingReport:
          return history.push(ROUTES.TEAM_MEETINGS, {
            clinicId: targetClinic?.id,
          });
        case NotificationsCTAText.SeeClinicSummary:
          return history.push(ROUTES.CLINICS.VIEW_CLINICS, {
            clinicId: targetClinic?.id,
          });
        case NotificationsCTAText.ContactCHW:
          return goToTargetChw();
        case NotificationsCTAText.AddLeagues:
          return history.push(ROUTES.CLINICS.LEAGUES.ROOT);
        case NotificationsCTAText.AssignToLeagues:
          return history.push(ROUTES.CLINICS.LEAGUES.ROOT);
        case NotificationsCTAText.CHWsOptedOut:
          return history.push(ROUTES.HEALTH_CARE_WORKER.OPTED_OUT, {
            ...actionJson?.state,
          } as HealthCareWorkerOptedOutRouteState);
        case NotificationsCTAText.DuplicateClientPregnantMom:
          return goToTargetChw();
        case NotificationsCTAText.DuplicateClientChild:
          return goToTargetChw();
        case NotificationsCTAText.AdminNextMonthTLMeetingTopic:
          return history.push(ROUTES.TL_MEETINGS.EDIT_TOPICS);
        case NotificationsCTAText.ClinicMissingTL:
          return history.push({
            pathname: ROUTES.CLINICS.VIEW_CLINICS,
            state: {
              clinic: targetClinic,
              openEditPanel: true,
            } as ClinicsRouteState,
          });
        case NotificationsCTAText.NoMeetingReportClinic:
          return goToTargetTeamLead();
        default:
          return null;
      }
    },
    [
      actionJson?.state,
      goToTargetChw,
      goToTargetTeamLead,
      history,
      targetClinic,
    ]
  );

  const handleNotificationClick = useCallback(
    (isToShowDismissButton: boolean) => {
      // The action.url for duplicate-client notifications points at the CHW
      // list page (/users/health-care-worker) rather than the CHW detail page,
      // so it can't be used directly - route via goToTargetChw instead, which
      // has the full state shape the detail page needs.
      if (healthCareWorkerId) {
        goToTargetChw();
        if (!isToShowDismissButton && !dontMarkAsRead)
          markAsRead({ variables: { notificationId: id } });
        return;
      }

      // Same issue as above: the no-meeting-report-submitted-for-clinic action.url points at
      // /clinics/view-clinics, but the CTA is meant to open the team lead's own profile - route
      // via goToTargetTeamLead instead, which has the full state shape the detail page needs.
      if (teamLeadId) {
        goToTargetTeamLead();
        if (!isToShowDismissButton && !dontMarkAsRead)
          markAsRead({ variables: { notificationId: id } });
        return;
      }

      if (action) {
        try {
          const actionData = JSON.parse(action) as MessageActionConfig;
          if (actionData.url) {
            history.push({ pathname: actionData.url, state: actionData.state });
            if (!isToShowDismissButton && !dontMarkAsRead)
              markAsRead({ variables: { notificationId: id } });
            return;
          }
        } catch (e) {
          console.error('Could not parse action', e);
        }
      }

      handleRedirectURL(cTA);
      if (!readDate && !isToShowDismissButton) {
        markAsRead({
          variables: {
            notificationId: id,
          },
        });
      }
    },
    [
      action,
      cTA,
      dontMarkAsRead,
      goToTargetChw,
      goToTargetTeamLead,
      handleRedirectURL,
      healthCareWorkerId,
      id,
      markAsRead,
      readDate,
      teamLeadId,
    ]
  );

  // const handleNotificationClick = useCallback(() => {
  //   handleRedirectURL(cTA);
  //   if (!readDate) {
  //     markAsRead({
  //       variables: {
  //         notificationId: id,
  //       },
  //     });
  //   }
  // }, [cTA, handleRedirectURL, id, markAsRead, readDate]);

  const onDismiss = () => {
    disableNotification({
      variables: {
        notificationId: id,
      },
      onCompleted: () => refetchNotification(),
    });
  };

  if (loadingClinicsData || loadingHcwData || loadingTeamLeadData) {
    return (
      <div className={classNames(className, 'w-full rounded-xl bg-white p-4')}>
        <LoadingSpinner
          size="medium"
          spinnerColor="adminPortalBg"
          backgroundColor="secondary"
        />
      </div>
    );
  }

  return (
    <Card
      className={classNames(
        className,
        'flex w-full gap-3 rounded-xl bg-white p-4'
      )}
    >
      <div>{handleIcon(statusColor)}</div>
      <div>
        <div className="flex items-center gap-2">
          <Typography type={'help'} text={date} color={'textLight'} />
          {!readDate && <div className="bg-infoMain h-2 w-2 rounded-full" />}
        </div>
        <Typography
          type={'body'}
          text={title}
          color={'textMid'}
          weight="bold"
        />
        <Typography type={'body'} text={subject} color={'textLight'} />
        <div className="flex gap-3">
          <Button
            className="mt-2 rounded-xl px-4 shadow-none hover:opacity-80"
            disabled={loadingDisableNotification}
            isLoading={loadingDisableNotification}
            text={ctaText}
            type="filled"
            color="secondary"
            textColor="white"
            onClick={() => handleNotificationClick(isToShowDismissButton)}
            // onClick={handleNotificationClick(isToShowDismissButton)}
          />
          {isToShowDismissButton && (
            <Button
              disabled={loadingDisableNotification}
              isLoading={loadingDisableNotification}
              className="mt-2 rounded-xl px-4 shadow-none hover:opacity-80"
              text="Dismiss"
              type="outlined"
              color="tertiary"
              textColor="tertiary"
              onClick={onDismiss}
            />
          )}
        </div>
      </div>
    </Card>
  );
};
