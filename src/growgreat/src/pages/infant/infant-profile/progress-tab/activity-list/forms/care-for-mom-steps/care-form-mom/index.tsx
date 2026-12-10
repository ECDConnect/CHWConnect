import { Divider } from '@ecdlink/ui';
import CareForMomImage from '../../assets/careForMom.png';
import { SuccessCard } from '@/components/success-card/success-card';
import CelebrateIcon from '@/assets/celebrateIcon.svg?react';
import {
  Label,
  Header,
  TipCard,
} from '@/pages/infant/infant-profile/components';
import { DialogPosition, Dialog } from '@ecdlink/ui';
import Pregnant from '@/assets/pregnant.svg';
import { DynamicFormProps } from '../../dynamic-form';
import { useEffect } from 'react';
import { MoreInformation } from '../../components/more-information';

export const CareForMomStep = ({
  infant,
  isTipPage,
  setIsTip,
  setEnableButton,
}: DynamicFormProps) => {
  useEffect(() => {
    setEnableButton && setEnableButton(true);
  }, [setEnableButton]);

  const infantCaregiver = infant?.caregiver || infant?.mother?.user;
  const isMotherLastSixMonths =
    infant?.caregiver?.isMother && infant?.caregiver?.insertedDate
      ? new Date(infant.caregiver.insertedDate) >
        new Date(new Date().setMonth(new Date().getMonth() - 6))
      : false;

  return (
    <>
      <Header
        backgroundColor="tertiary"
        customIcon={Pregnant}
        title="Care for mom"
        subTitle={`${infantCaregiver?.firstName || ''} ${
          infant?.caregiver?.surname || ''
        }`}
      />
      <img src={CareForMomImage} className="w-full" alt="care for mom" />
      <div className="flex flex-col gap-4 p-4">
        <TipCard
          buttonText="See more info"
          buttonIcon="InformationCircleIcon"
          onClick={() => setIsTip && setIsTip(true)}
        />

        {isMotherLastSixMonths && (
          <SuccessCard
            customIcon={<CelebrateIcon className="h-14	w-14" />}
            text={`Congratulations to ${infantCaregiver?.firstName || ''}!`}
            textColour="successDark"
            subTextColours="textDark"
            color="successBg"
          />
        )}
        <Divider dividerType="dashed" />
        <Label
          text={`Ask ${infantCaregiver?.firstName || ''} how they are feeling.`}
        />
        <Divider dividerType="dashed" />
      </div>
      <Dialog
        fullScreen={true}
        visible={isTipPage ? isTipPage : false}
        position={DialogPosition.Full}
      >
        <MoreInformation
          section="Care for mom"
          subTitle="Care for mom"
          onClose={() => setIsTip?.(false)}
        />
      </Dialog>
    </>
  );
};
