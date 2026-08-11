import { useDialog, useTheme } from '@ecdlink/core';
import { ActionModal, BannerWrapper, DialogPosition } from '@ecdlink/ui';
import { useEffect, useState } from 'react';
import { useSelector, shallowEqual } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { userActions, userSelectors, userThunkActions } from '@store/user';
import { AddPhoto } from './components/add-photo/add-photo';
import { EditPractitionerSteps } from './edit-practitioner-profile.types';
import { useOnlineStatus } from '@hooks/useOnlineStatus';
import { PractitionerSetup } from './components/practitioner-setup/practitioner-setup';
import { WelcomePage } from '@/components/welcome-page';

import ROUTES from '@/routes/routes';
import { useAppDispatch } from '@store';
import {
  healthCareWorkerActions,
  healthCareWorkerThunkActions,
} from '@/store/healthCareWorker';
import {
  notificationActions,
  notificationsSelectors,
} from '@store/notifications';
import { notificationTagConfig } from '@/constants/notifications';
import { UpdateHealthCareWorkerInputModelInput } from '@ecdlink/graphql';

export const EditPractitionerProfile: React.FC = () => {
  const appDispatch = useAppDispatch();
  const history = useHistory();
  const { theme } = useTheme();
  const dialog = useDialog();
  const { isOnline } = useOnlineStatus();

  const user = useSelector(userSelectors.getUser, shallowEqual);
  const [label, setLabel] = useState('');
  const [activeStep, setActiveStep] = useState(EditPractitionerSteps.WELCOME);
  const [language, setLanguage] = useState<string>();

  const completeProfileNotification = useSelector(
    notificationsSelectors.getAllNotifications
  ).find((item) =>
    item?.message?.cta?.includes(
      notificationTagConfig?.CompleteProfile.cta ?? ''
    )
  );

  useEffect(() => {
    if (activeStep === EditPractitionerSteps.WELCOME) {
      setLabel('Welcome');
    } else {
      setLabel(
        `step ${activeStep} of ${
          Object.values(EditPractitionerSteps).filter(Number).length
        }`
      );
    }
  }, [activeStep]);

  const onAllStepsComplete = (profileImageDataUrl: string) => {
    appDispatch(userActions.setProfileImageUrl(profileImageDataUrl || ''));
    if (isOnline) {
      appDispatch(
        userThunkActions.updateUser({
          ...user,
          profileImageUrl: profileImageDataUrl,
        })
      );
    }

    // Complete registration
    const input: UpdateHealthCareWorkerInputModelInput = {
      isRegistered: true,
      languageId: language,
    };
    appDispatch(healthCareWorkerActions.updateHealthCareWorker(input));
    if (isOnline) {
      appDispatch(
        healthCareWorkerThunkActions.updateHealthCareWorker({
          userId: user?.id!,
          input: input,
        })
      );
    }

    // Clean up & navigate
    if (completeProfileNotification) {
      appDispatch(
        notificationActions.removeNotification(completeProfileNotification)
      );
    }

    history.push(ROUTES.ROOT);
  };

  const steps = (step: EditPractitionerSteps) => {
    switch (step) {
      case EditPractitionerSteps.SETUP_PRACTITIONER:
        return (
          <PractitionerSetup
            onSubmit={(form: string) => {
              setLanguage(form);
              setActiveStep(EditPractitionerSteps.ADD_PHOTO);
            }}
          />
        );

      case EditPractitionerSteps.ADD_PHOTO:
        return (
          <AddPhoto
            onSubmit={(url) => onAllStepsComplete(url!)} // url is string | undefined
          />
        );

      case EditPractitionerSteps.WELCOME:
      default:
        return (
          <WelcomePage
            onNext={() =>
              setActiveStep(EditPractitionerSteps.SETUP_PRACTITIONER)
            }
          />
        );
    }
  };

  const exitPrompt = () => {
    dialog({
      position: DialogPosition.Middle,
      render: (onSubmit, onCancel) => (
        <ActionModal
          icon={'ExclamationCircleIcon'}
          iconColor={'alertMain'}
          iconBorderColor="alertBg"
          importantText={'If you leave now your changes will not be saved.'}
          actionButtons={[
            {
              colour: 'primary',
              text: 'Yes, exit',
              onClick: () => {
                onSubmit();
                history.push(ROUTES?.DASHBOARD, { notRegistered: true });
              },
              textColour: 'white',
              type: 'filled',
              leadingIcon: 'LoginIcon',
            },
            {
              colour: 'primary',
              text: 'No, continue editing',
              onClick: () => {
                onCancel();
              },
              textColour: 'primary',
              type: 'outlined',
              leadingIcon: 'PencilIcon',
            },
          ]}
        />
      ),
    });
  };

  const onBack = () => {
    switch (activeStep) {
      case EditPractitionerSteps.SETUP_PRACTITIONER:
        return setActiveStep(EditPractitionerSteps.WELCOME);
      case EditPractitionerSteps.ADD_PHOTO:
        return setActiveStep(EditPractitionerSteps.SETUP_PRACTITIONER);
      case EditPractitionerSteps.WELCOME:
      default:
        return history.goBack();
    }
  };

  useEffect(() => {
    console.log('EditPractitionerProfile (re)mounted');
    return () => console.log('EditPractitionerProfile unmounted');
  }, []);

  return (
    <BannerWrapper
      size={activeStep === EditPractitionerSteps.WELCOME ? 'large' : 'medium'}
      renderBorder={true}
      showBackground={activeStep === EditPractitionerSteps.WELCOME}
      title={'Edit Profile'}
      subTitle={label}
      onBack={onBack}
      onClose={exitPrompt}
      backgroundColour={'white'}
      className={activeStep === EditPractitionerSteps.WELCOME ? 'relative' : ''}
      backgroundUrl={
        activeStep === EditPractitionerSteps.WELCOME
          ? theme?.images.graphicOverlayUrl
          : ''
      }
      displayOffline={!isOnline}
    >
      <div className={'px-4'}>{steps(activeStep)}</div>
    </BannerWrapper>
  );
};
