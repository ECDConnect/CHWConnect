import {
  Button,
  Dialog,
  Divider,
  ProfileAvatar,
  Typography,
  DialogPosition,
  renderIcon,
  IMAGE_WIDTH,
} from '@ecdlink/ui';
import React, { useState } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { PhotoPrompt } from '../../../../../components/photo-prompt/photo-prompt';
import { userSelectors } from '@/store/user';
import * as styles from '../../edit-practitioner-profile.styles';
import { AddPhotoProps } from './add-photo.types';

export const AddPhoto: React.FC<AddPhotoProps> = ({ onSubmit, isLoading }) => {
  const acceptedMimeFormats = [
    'image/jpeg',
    'image/png',
    'image/heic',
    'image/heif',
  ];

  const user = useSelector(userSelectors.getUser, shallowEqual);

  const [editProfilePictureVisible, setEditProfilePictureVisible] =
    useState(false);
  const [previewUrl, setPreviewUrl] = useState(user?.profileImageUrl ?? '');

  const displayProfilePicturePrompt = () => {
    setEditProfilePictureVisible(!editProfilePictureVisible);
  };

  const picturePromtOnAction = async (imageBaseString: string) => {
    setEditProfilePictureVisible(false);
    setPreviewUrl(imageBaseString);
  };

  const handleDelete = () => {
    setEditProfilePictureVisible(false);
    setPreviewUrl('');
  };

  return (
    <>
      <Typography
        text={previewUrl ? 'Looking good!' : 'Add a Photo'}
        type="h1"
        color="primary"
        className={'mt-3'}
      />

      <Typography
        text={
          previewUrl
            ? 'Edit your photo by tapping the camera icon or tap save'
            : 'Add a photo of yourself so your coach and club will recognise you.'
        }
        type="body"
        color="textDark"
        className="font-medium"
      />

      <div className={'inline-flex w-full justify-center pt-16 pb-12'}>
        <ProfileAvatar
          dataUrl={previewUrl ?? ''}
          size={'header'}
          onPressed={displayProfilePicturePrompt}
          hasConsent={true}
        />
      </div>

      <Divider dividerType="solid" className="mb-4" />

      <Button
        className="w-full"
        color="primary"
        type="outlined"
        onClick={() => {
          onSubmit(previewUrl);
        }}
        isLoading={isLoading}
      >
        {renderIcon(previewUrl ? 'SaveIcon' : 'ClockIcon', styles.iconPrimary)}
        <Typography
          type="h6"
          className="ml-2"
          text={previewUrl ? 'Save' : 'Skip'}
          color="primary"
        />
      </Button>

      <Dialog
        visible={editProfilePictureVisible}
        position={DialogPosition.Bottom}
      >
        <div className={'p-4'}>
          <PhotoPrompt
            acceptedMimeFormats={acceptedMimeFormats}
            resolutionLimit={IMAGE_WIDTH}
            title="Profile Photo"
            onClose={displayProfilePicturePrompt}
            onAction={picturePromtOnAction}
            onDelete={previewUrl ? handleDelete : undefined}
          ></PhotoPrompt>
        </div>
      </Dialog>
    </>
  );
};
