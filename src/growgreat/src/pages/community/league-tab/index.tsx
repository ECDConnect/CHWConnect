import {
  Alert,
  AlertProps,
  Button,
  LoadingSpinner,
  PointsDetailsCard,
  Typography,
} from '@ecdlink/ui';
import { useSelector } from 'react-redux';
import Badge from '@ecdlink/ui/src/assets/badge/badge_neutral.svg?react';
import PollyImpressed from '@/assets/pollyImpressed.svg?react';
import PollyNeutral from '@/assets/pollyNeutral.svg?react';
import PollyHappy from '@/assets/pollyHappy.svg?react';
import { useAppDispatch } from '@/store';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useThunkFetchCall } from '@/hooks/useThunkFetchCall';
import {
  CommunityActions,
  getLeagueById,
} from '@/store/community/community.actions';
import { communitySelectors } from '@/store/community';
import { calculateClinicLeaguePositionPercentiles } from '@/utils/community/league-position';
import {
  getCommunityQuarterDescription,
  getStringFromClassNameOrId,
  LeagueClinicPointsDto,
  useSnackbar,
} from '@ecdlink/core';
import { NoCommunityFound } from '../0-components/no-community-found';
import {
  COMMUNITY_WALKTHROUGH_STEPS,
  communityWalkthroughSteps,
} from '../walkthrough/steps';
import { useWindowSize } from 'react-use';
import { useWalkthroughContext } from '@/context/walkthrougContext';
import { dummyClinic, dummyLeague } from '../walkthrough/community-dummy';

export const LeagueTab: React.FC<React.PropsWithChildren<unknown>> = () => {
  const [showAbove, setShowAbove] = useState<number>(1);
  const [showBelow, setShowBelow] = useState<number>(1);

  const realCurrentClinic = useSelector(communitySelectors.getClinicSelector);
  const realLeague = useSelector(communitySelectors.getLeagueSelector);

  const topClinic = (
    isEndOfTheYear: boolean
  ): {
    name: string;
    rank: number;
    score: number;
  } => {
    let clinic: LeagueClinicPointsDto = league!.clinics[0];
    if (isEndOfTheYear) {
      clinic = league!.clinics.find(
        (clinic) => clinic.leagueRankingForYear === 1
      )!;
    } else {
      clinic = league!.clinics.find(
        (clinic) => clinic.leagueRankingForQuarter === 1
      )!;
    }
    return {
      name: clinic.clinicName,
      rank: isEndOfTheYear
        ? clinic.leagueRankingForYear
        : clinic.leagueRankingForQuarter,
      score: isEndOfTheYear
        ? clinic.pointsTotalForYear
        : clinic.pointsTotalForQuarter,
    };
  };

  const appDispatch = useAppDispatch();

  const { showMessage } = useSnackbar();

  const { height } = useWindowSize();

  const today = new Date();

  const {
    state: { run: isWalkthrough, tourActive },
  } = useWalkthroughContext();

  const useWalkthroughData = isWalkthrough || tourActive;
  const currentClinic = useWalkthroughData
    ? (dummyClinic as unknown as typeof realCurrentClinic)
    : realCurrentClinic;
  const league = useWalkthroughData
    ? (dummyLeague as unknown as typeof realLeague)
    : realLeague;

  const headerHeight = useWalkthroughData ? 0 : 122;

  const {
    isLoading: isLoadingLeague,
    wasLoading: wasLoadingLeague,
    isRejected: isRejectedLeague,
    error: errorLeague,
  } = useThunkFetchCall('community', CommunityActions.GET_LEAGUE_BY_ID);
  const {
    isLoading: isLoadingClinic,
    wasLoading: wasLoadingClinic,
    isRejected: isRejectedClinic,
    error: errorClinic,
  } = useThunkFetchCall('community', CommunityActions.GET_CLINIC_BY_ID);

  const isLoading = isLoadingLeague || (!currentClinic && isLoadingClinic);
  const wasLoading = wasLoadingLeague || wasLoadingClinic;
  const isRejected = isRejectedLeague || isRejectedClinic;
  const error = errorLeague || errorClinic;

  const { quarterDescription } = getCommunityQuarterDescription(today);

  useEffect(() => {
    if (wasLoading && !isLoading && isRejected) {
      showMessage({
        message: error,
        type: 'error',
      });
    }
  }, [error, isLoading, isRejected, showMessage, wasLoading]);

  const userClinic = league?.clinics.find(
    (clinic) => clinic.clinicId === currentClinic?.id
  );

  // From 1 to 15 October, show the end-of-year league scoreboard instead of the quarterly board.
  const isEndOfTheYear = today.getMonth() === 9 && today.getDate() <= 15;

  const noScores =
    league?.clinics.findIndex(
      (clinic) =>
        clinic[
          isEndOfTheYear ? 'pointsTotalForYear' : 'pointsTotalForQuarter'
        ] > 0
    ) === -1;

  const userClinicPosition = noScores
    ? 0
    : isEndOfTheYear
    ? userClinic?.leagueRankingForYear ?? 0
    : userClinic?.leagueRankingForQuarter ?? 0;

  const userClinicBottom = userClinicPosition === (league?.clinics.length || 0);

  const isFirstPlace = userClinicPosition === 1;
  const isSecondPlace = userClinicPosition === 2;
  const isThirdPlace = userClinicPosition === 3;

  const { isTop25PercentInTheLeague, isMiddle50PercentInTheLeague } =
    calculateClinicLeaguePositionPercentiles(
      league?.clinics ?? [],
      userClinicPosition
    );

  const isToShowRanking =
    league?.clinics?.some((clinic) =>
      isEndOfTheYear
        ? clinic.pointsTotalForYear > 0
        : clinic.pointsTotalForQuarter > 0
    ) ?? false;

  const description = isEndOfTheYear
    ? `Oct ${today.getFullYear() - 1} to Sep ${today.getFullYear()}`
    : `Points earned so far in ${quarterDescription.replace(': ', ' (')})`;

  const alertProps = useMemo((): AlertProps => {
    const message = `You ended the year in position ${userClinicPosition} in the ${league?.name} league.`;
    if (isFirstPlace) {
      return {
        type: 'warning',
        title: `Well done ${currentClinic?.name} team!`,
        message: `You won first place in the ${league?.name} league!`,
        customIcon: <PollyImpressed className="h-14 w-14 self-center" />,
      };
    }

    if (isSecondPlace || isThirdPlace) {
      return {
        type: 'warning',
        title: `Well done ${currentClinic?.name} team!`,
        message: `You ended the year in ${
          isSecondPlace ? 'second' : 'third'
        } place in the ${league?.name} league!`,
        customIcon: <PollyImpressed className="h-14 w-14 self-center" />,
      };
    }

    if (isTop25PercentInTheLeague) {
      return {
        type: 'warning',
        title: `Good job ${currentClinic?.name} team!`,
        message,
        customIcon: <PollyHappy className="h-14 w-14 self-center" />,
      };
    }

    if (isMiddle50PercentInTheLeague) {
      return {
        type: 'warning',
        title: `Not too bad ${currentClinic?.name} team!`,
        message,
        customIcon: <PollyHappy className="h-14 w-14 self-center" />,
      };
    }

    return {
      type: 'warning',
      title: `Keep going, ${currentClinic?.name} team!`,
      message,
      customIcon: <PollyNeutral className="h-14 w-14 self-center" />,
    };
  }, [
    currentClinic?.name,
    isFirstPlace,
    isMiddle50PercentInTheLeague,
    isSecondPlace,
    isThirdPlace,
    isTop25PercentInTheLeague,
    league?.name,
    userClinicPosition,
  ]);

  const clinics = useMemo(() => {
    let clinicList = [];

    if (isToShowRanking) {
      clinicList = league?.clinics ?? [];
    } else {
      clinicList =
        league?.clinics.filter((clinic) =>
          noScores
            ? clinic.clinicId !== currentClinic?.id
            : clinic.clinicId === currentClinic?.id
        ) ?? [];
    }

    return [...clinicList].sort((a, b) => {
      const aRanking = isEndOfTheYear
        ? a?.leagueRankingForYear
        : a?.leagueRankingForQuarter;
      const bRanking = isEndOfTheYear
        ? b?.leagueRankingForYear
        : b?.leagueRankingForQuarter;

      return aRanking - bRanking;
    });
  }, [
    currentClinic?.id,
    isEndOfTheYear,
    isToShowRanking,
    league?.clinics,
    noScores,
  ]);

  // Set up which clinics to show
  const handleClinicPosition = useCallback(() => {
    if (!!league?.clinics.length && league?.clinics.length <= 15) {
      setShowAbove(userClinicPosition);
      setShowBelow(league?.clinics.length - userClinicPosition - 1);
    }

    if (userClinicPosition === 0) {
      setShowAbove(0);
      setShowBelow(4);
    } else if (userClinicPosition <= 5) {
      setShowAbove(userClinicPosition);
      setShowBelow(4 - userClinicPosition);
    } else if (userClinicBottom) {
      setShowAbove(3);
    } else {
      setShowAbove(2);
      setShowBelow(0);
    }
  }, [league?.clinics.length, userClinicBottom, userClinicPosition]);

  useEffect(() => {
    handleClinicPosition();
  }, [handleClinicPosition]);

  useEffect(() => {
    // Never fetch with walkthrough dummy ids (not real UUIDs / not in DB)
    if (useWalkthroughData) {
      return;
    }
    if (!!currentClinic?.league?.id) {
      appDispatch(
        getLeagueById({
          leagueId: currentClinic.league.id,
          forceReload: true,
        })
      );
    }
  }, [appDispatch, currentClinic?.league?.id, useWalkthroughData]);

  if (isLoading && !useWalkthroughData) {
    return (
      <LoadingSpinner
        className="mt-6"
        size="medium"
        spinnerColor="primary"
        backgroundColor="uiLight"
      />
    );
  }

  if (!league) {
    return <NoCommunityFound />;
  }

  return (
    <div
      className="flex flex-col overflow-auto p-4 pt-6"
      style={{ height: height - headerHeight }}
    >
      <Typography type="h2" text={`${league?.name ?? ''} scoreboard`} />
      <Typography
        type="h4"
        color="textMid"
        text={description}
        className="mb-6"
      />
      {isEndOfTheYear && (
        <Alert
          className="mb-4"
          type="warning"
          title={alertProps.title}
          titleColor="textDark"
          message={alertProps.message}
          messageColor="textMid"
          customIcon={<div>{alertProps.customIcon}</div>}
        />
      )}
      {!!league && !!league.clinics.length && (
        <div
          id={getStringFromClassNameOrId(
            communityWalkthroughSteps[COMMUNITY_WALKTHROUGH_STEPS.TWO].target
          )}
        >
          {/* Show top clinic if not already included */}
          {!!league && userClinicPosition - showAbove > 0 && (
            <PointsDetailsCard
              pointsEarned={topClinic(isEndOfTheYear).score}
              activityCount={topClinic(isEndOfTheYear).rank}
              hideActivityCount={!isToShowRanking}
              title={topClinic(isEndOfTheYear).name}
              size="medium"
              className={'mb-1'}
              colour={'successBg'}
              badgeTextColour={'white'}
              badgeImage={
                <Badge
                  className="absolute z-0 h-full w-full"
                  fill={'var(--successMain)'}
                />
              }
            />
          )}
          {/* Show select more if we are not already at the top */}
          {!!league && userClinicPosition - showAbove > 0 && (
            <Button
              shape="normal"
              color="primary"
              type="outlined"
              icon="ArrowUpIcon"
              text="See more teams"
              textColor="primary"
              onClick={() => setShowAbove(showAbove + 5)}
              className={'mb-4 mt-3 w-full rounded-2xl'}
            />
          )}
          {!isToShowRanking && (
            <PointsDetailsCard
              pointsEarned={0}
              activityCount={0}
              hideActivityCount
              title={userClinic?.clinicName ?? ''}
              size="medium"
              className={'mb-3 shadow-md'}
              colour={'successMain'}
              badgeTextColour={'successMain'}
              textColour="white"
              badgeImage={
                <Badge className="absolute z-0 h-full w-full" fill={'#FFFF'} />
              }
            />
          )}
          <div>
            {/* Show main group around users clinic */}
            {clinics
              .slice(
                Math.max(userClinicPosition - showAbove, 0),
                useWalkthroughData ? 2 : userClinicPosition + showBelow + 1
              )
              .map((clinic) => {
                const leagueRanking = isEndOfTheYear
                  ? clinic.leagueRankingForYear
                  : clinic.leagueRankingForQuarter;

                return (
                  <div key={clinic.clinicId}>
                    <PointsDetailsCard
                      pointsEarned={
                        noScores
                          ? 0
                          : isEndOfTheYear
                          ? clinic.pointsTotalForYear
                          : clinic.pointsTotalForQuarter
                      }
                      activityCount={noScores ? 0 : leagueRanking}
                      hideActivityCount={!isToShowRanking}
                      title={clinic.clinicName}
                      size="medium"
                      className={
                        clinic.clinicId === currentClinic?.id
                          ? 'mb-3 mt-3 shadow-md'
                          : 'mb-1'
                      }
                      textColour={
                        clinic.clinicId === currentClinic?.id
                          ? 'white'
                          : 'textMid'
                      }
                      colour={
                        clinic.clinicId === currentClinic?.id
                          ? 'successMain'
                          : leagueRanking <= 3 && isToShowRanking
                          ? 'successBg'
                          : 'uiBg'
                      }
                      badgeTextColour={
                        clinic.clinicId === currentClinic?.id
                          ? 'successMain'
                          : 'white'
                      }
                      badgeImage={
                        <Badge
                          className="absolute z-0 h-full w-full"
                          fill={
                            clinic.clinicId === currentClinic?.id
                              ? '#FFFFFF'
                              : leagueRanking <= 3 && isToShowRanking
                              ? 'var(--successMain)'
                              : 'var(--primary)'
                          }
                        />
                      }
                    />
                  </div>
                );
              })}
          </div>
          {/* Show select more button if we are not already at the bottom */}
          {!!league &&
            userClinicPosition + showBelow < league.clinics.length - 1 && (
              <Button
                shape="normal"
                color="primary"
                type="outlined"
                icon="ArrowDownIcon"
                text="See more teams"
                textColor="primary"
                onClick={() => setShowBelow(showBelow + 5)}
                className={'mb-4 mt-3 w-full rounded-2xl'}
              />
            )}
        </div>
      )}
    </div>
  );
};
