import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useHistory } from 'react-router';

import { LoginRequestModel } from '@ecdlink/core';
import {
  Alert,
  Button,
  Divider,
  FormInput,
  Typography,
  ActionModal,
  PasswordInput,
} from '@ecdlink/ui';
import { yupResolver } from '@hookform/resolvers/yup';

import { useOnlineStatus } from '@/hooks/useOnlineStatus';

import { useAppDispatch } from '@/store';
import { settingActions } from '@/store/settings';
import { authActions, authThunkActions } from '@/store/auth';

import {
  LoginModel,
  loginSchema,
  initialLoginValues,
} from '@/schemas/auth/login/login';

import * as styles from '@/pages/auth/login-modal/login-modal.styles';

import ROUTES from '@/routes/routes';
import packageInfo from '@@/package.json';
import {
  clearOfflineCredentials,
  clearUserScopedStoreIfUserChanged,
} from '@/utils/user/user-scoped-store.utils';

interface LoginModalProps {
  loginSuccessful: () => void;
}

export const LoginModal: React.FC<React.PropsWithChildren<LoginModalProps>> = ({
  loginSuccessful,
}) => {
  const appDispatch = useAppDispatch();
  const history = useHistory();
  const [displayError, setDisplayError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [idFieldVisible, setIdFieldVisible] = useState(true);

  const { isOnline } = useOnlineStatus();

  const {
    register: loginRegister,
    setValue: loginSetValue,
    formState: loginFormState,
    getValues: loginFormGetValues,
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: initialLoginValues,
    mode: 'onChange',
  });
  const { isValid } = loginFormState;

  const submitForm = async () => {
    setDisplayError(false);
    if (isValid) {
      setIsLoading(true);
      const body: LoginRequestModel = {
        username: loginFormGetValues().preferId
          ? loginFormGetValues().idField
          : loginFormGetValues().passportField,
        password: loginFormGetValues().password,
      };

      appDispatch(authThunkActions.login(body))
        .then(async (resultAction: any) => {
          if (
            authThunkActions.login.fulfilled.match(resultAction) &&
            resultAction.payload
          ) {
            const switchedUser = clearUserScopedStoreIfUserChanged(
              resultAction.payload.id
            );
            if (switchedUser) {
              clearOfflineCredentials();
            }

            loginSuccessful();
            appDispatch(
              settingActions.setApplicationVersion(packageInfo.version)
            );
            appDispatch(authActions.setUserExpired());
            setIsLoading(false);
          } else {
            setDisplayError(true);
            setIsLoading(false);
          }
        })
        .catch(() => {
          setDisplayError(true);
          setIsLoading(false);
        });
    }
  };

  const toggleIdAndpassport = (visible: boolean) => {
    const flag = !visible;
    loginSetValue(flag ? 'passportField' : 'idField', '');
    loginSetValue('preferId', flag);
    setIdFieldVisible(flag);
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.loginContainer}>
        <ActionModal
          icon="ExclamationCircleIcon"
          iconBorderColor="errorBg"
          iconColor="errorMain"
          importantText={`Your session has expired`}
          paragraphs={[
            'If you would like to continue, please re-login or reset',
          ]}
        />

        <form>
          <div>
            {idFieldVisible && (
              <FormInput<LoginModel>
                label={'ID number'}
                visible={true}
                nameProp={'idField'}
                register={loginRegister}
                placeholder={'E.g. 7601010338089'}
              />
            )}
            {!idFieldVisible && (
              <FormInput<LoginModel>
                label={'Passport number'}
                visible={true}
                nameProp={'passportField'}
                register={loginRegister}
              />
            )}
            {!idFieldVisible && (
              <Button
                className={'mb-2 mt-3'}
                type="outlined"
                color="primary"
                background={'transparent'}
                size="small"
                onClick={() => toggleIdAndpassport(idFieldVisible)}
              >
                <Typography
                  type="small"
                  color="primary"
                  text={'Enter ID number instead'}
                ></Typography>
              </Button>
            )}
            {idFieldVisible && (
              <Button
                className={'mb-2 mt-3'}
                type="outlined"
                color="primary"
                size="small"
                background={'transparent'}
                onClick={() => toggleIdAndpassport(idFieldVisible)}
              >
                <Typography
                  type="small"
                  color="primary"
                  text={'Enter passport number instead'}
                ></Typography>
              </Button>
            )}
            <PasswordInput<LoginModel>
              label={'Password'}
              className={'mb-2 mt-1'}
              nameProp={'password'}
              sufficIconColor={'uiMidDark'}
              value={loginFormGetValues().password}
              register={loginRegister}
            />
            <Divider />
            {displayError && (
              <Alert
                className={'mb-3 mt-5'}
                message={'Password or ID incorrect. Please try again'}
                type={'error'}
              />
            )}
          </div>
          {!isOnline && (
            <Alert
              className={'mb-3 mt-5'}
              title="Your internet connection is unstable."
              type={'warning'}
            />
          )}

          <Button
            className={'mt-3 w-full'}
            type="filled"
            isLoading={isLoading}
            color="primary"
            disabled={!isValid || !isOnline}
            onClick={submitForm}
          >
            <Typography type="help" color="white" text={'Log in'} />
          </Button>

          <Button
            className={'mt-3 w-full'}
            type="filled"
            color="alertMain"
            onClick={async () => {
              appDispatch(authActions.resetAuthState());
              history ? history.push(ROUTES.LOGIN) : window.location.reload();
            }}
          >
            <Typography
              type="help"
              color="white"
              text={'Reset & Go back to login'}
            />
          </Button>
        </form>
      </div>
    </div>
  );
};
