import { UserConsentDto, UserDto } from '@ecdlink/core';

export type UserState = {
  user: UserDto | undefined;
  userLocalePreference: string;
  userConsent: UserConsentDto[] | undefined;
  unstableConnection: boolean;
};

export type UserResetPasswrodParams = {
  newPassword: string;
};
