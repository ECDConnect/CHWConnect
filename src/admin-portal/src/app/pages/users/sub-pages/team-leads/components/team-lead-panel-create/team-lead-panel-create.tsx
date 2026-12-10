import { useApolloClient, useMutation, useQuery } from '@apollo/client';
import {
  initialUserDetailsValues,
  NOTIFICATION,
  RoleDto,
  RoleSystemNameEnum,
  useNotifications,
} from '@ecdlink/core';
import {
  AddTeamLeadInputModelInput,
  AddUsersToRole,
  CreateTeamLead,
  CreateUser,
  GetAllTeamLead,
  PortalUsersTlModel,
  RoleList,
  SendInviteToApplication,
  UserModelInput,
} from '@ecdlink/graphql';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { newGuid } from '../../../../../../utils/uuid.utils';
import { UserPanelCreateProps } from '../../../../components/users';
import {
  ActionModal,
  Alert,
  Button,
  Dialog,
  DialogPosition,
  SA_CELL_REGEX,
  SA_ID_REGEX,
  SA_PASSPORT_REGEX,
  Typography,
} from '@ecdlink/ui';
import { SaveIcon, XIcon } from '@heroicons/react/solid';
import FormField from '../../../../../../components/form-field/form-field';
import * as yup from 'yup';
import { idTypeEnum } from '../../../../../view-user/view-user.types';
import { useLocation } from 'react-router';
import { TeamLeadsRouteState } from '../../team-leads.types';

export default function TeamLeadPanelCreate(props: UserPanelCreateProps) {
  const { setNotification } = useNotifications();

  const { state } = useLocation<TeamLeadsRouteState>();

  const emitCloseDialog = (value: boolean) => {
    props.closeDialog(value);
  };
  const { data: roleData } = useQuery(RoleList, {
    fetchPolicy: 'cache-and-network',
  });

  useEffect(() => {
    if (roleData && roleData.roles) {
      addUserRole();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleData]);

  const apolloClient = useApolloClient();

  const { allTeamLeads } =
    apolloClient.readQuery<{ allTeamLeads?: PortalUsersTlModel[] }>({
      query: GetAllTeamLead,
      variables: state?.queryVariables,
    }) || {};

  const [createUser] = useMutation(CreateUser);
  const [createTeamLead, { loading }] = useMutation(CreateTeamLead);
  const [addRolesToUser] = useMutation(AddUsersToRole);
  const [sendInviteToApplication] = useMutation(SendInviteToApplication);

  const [selectedUserRoles, setUserRoles] = useState<RoleDto[]>([]);
  const [idType, setIdType] = useState<string>('idNumber');

  const userSchema = yup.object().shape({
    firstName: yup.string().required('First name is Required'),
    surname: yup.string().required('Surname is Required'),
    email: yup.string().email('Invalid email'),
    phoneNumber: yup
      .string()
      .matches(SA_CELL_REGEX, 'Phone number is not valid')
      .required('Cellphone number is required'),
    idNumber:
      idType === idTypeEnum.idNumber
        ? yup
            .string()
            .matches(SA_ID_REGEX, 'Id number is not valid')
            .required('ID Number is Required')
        : yup
            .string()
            .matches(SA_PASSPORT_REGEX, 'Passport is not valid')
            .required('ID Number is Required'),
  });

  // FORMS
  // USER FORM DETAILS
  const { register, formState, getValues, watch, handleSubmit } = useForm({
    resolver: yupResolver(userSchema),
    defaultValues: initialUserDetailsValues,
    mode: 'onChange',
  });

  const { errors, isValid, isDirty } = formState;

  const identification = watch('idNumber');

  const teamLeadMap = useMemo(
    () =>
      new Map(
        allTeamLeads?.map((teamLead) => [teamLead?.user?.idNumber, teamLead])
      ),
    [allTeamLeads]
  );

  const [identificationInUse, setIdentificationInUse] = useState<string>();
  const [displayFormIsDirty, setDisplayFormIsDirty] = useState(false);

  const isIdentificationInUse =
    !!identificationInUse && identificationInUse === identification;

  const identificationExists = () => {
    const teamLead = teamLeadMap.get(identification);
    if (teamLead) {
      setIdentificationInUse(teamLead?.user?.idNumber);
      return teamLead?.user?.idNumber;
    }
  };

  const onSave = async () => {
    if (identificationExists()) return;

    const success = await saveUser();
    if (success) {
      emitCloseDialog(true);
    }
  };

  const saveUser = async (): Promise<boolean> => {
    const userDetailForm = getValues();

    const userInputModel: UserModelInput = {
      id: newGuid(),
      isSouthAfricanCitizen: null,
      idNumber: userDetailForm.idNumber,
      verifiedByHomeAffairs: null,
      firstName: userDetailForm.firstName,
      surname: userDetailForm.surname,
      phoneNumber: userDetailForm.phoneNumber,
      contactPreference: 'sms',
    };

    try {
      const response = await createUser({
        variables: {
          input: { ...userInputModel },
        },
      });

      const userId = response.data?.addUser?.id;
      if (userId) {
        await saveTeamLead(userId);
        return true;
      }

      setNotification({
        title: 'Failed to Create Team Lead!',
        variant: NOTIFICATION.ERROR,
      });
      return false;
    } catch (err: any) {
      const graphQlMessage =
        err?.graphQLErrors?.[0]?.message ||
        err?.networkError?.result?.errors?.[0]?.message ||
        err?.message;

      // Identity collisions come back as ID/passport (or related) errors from addUser.
      // Keep the form open and surface the issue on the ID field as well as a toast.
      if (
        graphQlMessage?.includes('ID number') ||
        graphQlMessage?.includes('passport') ||
        graphQlMessage?.includes('these details')
      ) {
        setIdentificationInUse(userDetailForm.idNumber);
      }

      setNotification({
        title:
          graphQlMessage &&
          !String(graphQlMessage).includes('Response not successful')
            ? graphQlMessage
            : 'Failed to Create Team Lead!',
        variant: NOTIFICATION.ERROR,
      });
      return false;
    }
  };

  const saveTeamLead = async (userId: string) => {
    // comment this out to ensure FE builds for BE - revert changes
    const teamLeadModel: AddTeamLeadInputModelInput = {
      userId: userId,
    };

    await createTeamLead({
      variables: {
        input: { ...teamLeadModel },
      },
    })
      .then(() => {
        setNotification({
          title: 'Successfully Created Team Lead!',
          variant: NOTIFICATION.SUCCESS,
        });
      })
      .catch((err) => {
        setNotification({
          title: 'Failed to Create Team Lead!',
          variant: NOTIFICATION.ERROR,
        });
      });
    if (userId) {
      await saveRoles(userId);

      await sendInviteToApplication({
        variables: {
          userId: userId,
          inviteToPortal: true,
        },
      }).catch((err) => [
        setNotification({
          title: 'Failed to send Team Lead Invite!',
          variant: NOTIFICATION.SUCCESS,
        }),
      ]);
      setNotification({
        title: 'Successfully Sent Team Lead Invite!',
        variant: NOTIFICATION.SUCCESS,
      });
    }
  };

  const saveRoles = async (userId: string) => {
    const rolesToAdd: string[] = [RoleSystemNameEnum.TeamLead];

    await addRolesToUser({
      variables: {
        userId: userId,
        roleNames: rolesToAdd,
      },
    });
  };

  const addUserRole = () => {
    const role = roleData.roles.find(
      //TODO: Keeping this patern but the name should not be hard coded
      (role: RoleDto) => role.systemName === RoleSystemNameEnum.TeamLead
    );

    const copy = [...selectedUserRoles];
    if (!copy.some((x) => x.id === role.id)) {
      copy.push(role);
    }
    setUserRoles(copy);
  };

  const getComponent = () => {
    return (
      <>
        <div className="pb-2">
          {isDirty && (
            <div className="focus:ring-primary absolute -top-20 right-5 z-10 mt-6 flex h-7 items-center rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2">
              <button
                className="focus:ring-primary rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2"
                onClick={() => setDisplayFormIsDirty(true)}
              >
                <span className="sr-only">Close panel</span>
                <XIcon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
          )}
          <Typography
            type={'h1'}
            hasMarkup
            fontSize="24"
            weight="bold"
            text={`Create Team Lead`}
            color={'textMid'}
          />
          <Typography
            type={'help'}
            hasMarkup
            text={'Step 1 of 1'}
            color={'textMid'}
          />
        </div>
        <div className=" border-t border-dashed border-gray-500 px-4 py-5 ">
          <form className="space-y-6 divide-y divide-gray-200">
            <div className="space-y-0">
              <div className="grid grid-cols-1 ">
                <div className="my-0 sm:col-span-3">
                  <FormField
                    label={'First name *'}
                    nameProp={'firstName'}
                    register={register}
                    error={errors.firstName?.message}
                    placeholder="First name"
                  />
                </div>
                <div className="my-4 sm:col-span-3">
                  <FormField
                    label={'Surname *'}
                    nameProp={'surname'}
                    register={register}
                    error={errors.surname?.message}
                    placeholder="Surname/family name"
                  />
                </div>
                <div className="my-4 sm:col-span-3">
                  <FormField
                    label={'Cellphone number *'}
                    nameProp={'phoneNumber'}
                    register={register}
                    error={errors.phoneNumber?.message}
                    placeholder="eg. 0650025055"
                  />
                </div>

                <div className="my-4 sm:col-span-3">
                  <Typography
                    text={
                      'Which kind of identification do you have for the Team Lead? *'
                    }
                    type={'body'}
                    color={'textMid'}
                  />
                  <div className=" mb-4 flex flex-row">
                    <Button
                      className={'mr-1 mt-3 w-full rounded-md '}
                      type={'filled'}
                      color={idType === 'idNumber' ? 'tertiary' : 'errorBg'}
                      onClick={() => setIdType('idNumber')}
                    >
                      <Typography
                        type="help"
                        color={idType === 'idNumber' ? 'white' : 'tertiary'}
                        text="Id Number"
                      ></Typography>
                    </Button>

                    <Button
                      className={'mr-1 mt-3 w-full rounded-md '}
                      type={'filled'}
                      color={idType === 'idNumber' ? 'errorBg' : 'tertiary'}
                      onClick={() => setIdType('Passport')}
                    >
                      <Typography
                        type="help"
                        color={idType === 'Passport' ? 'white' : 'tertiary'}
                        text="Passport"
                      ></Typography>
                    </Button>
                  </div>
                  <FormField
                    label={idType === 'idNumber' ? 'Id number *' : 'Passport *'}
                    nameProp={'idNumber'}
                    register={register}
                    error={
                      isIdentificationInUse
                        ? `A user already exists with this ${
                            idType === idTypeEnum.idNumber ? 'ID' : 'passport'
                          } number.`
                        : errors.idNumber?.message
                    }
                    placeholder={
                      idType === 'idNumber'
                        ? 'e.g 6201014800088'
                        : 'e.g EN000666'
                    }
                  />
                </div>
                <Alert
                  className="mt-2 rounded-md"
                  title="An invitation will be sent to the new user when you click save."
                  type="info"
                />
              </div>
            </div>
          </form>
          <Dialog
            className="right-50 absolute w-6/12"
            stretch
            visible={displayFormIsDirty}
            position={DialogPosition.Middle}
          >
            <ActionModal
              icon={'InformationCircleIcon'}
              iconColor="alertMain"
              iconBorderColor="alertBg"
              importantText={`Discard unsaved changes?`}
              detailText={
                'If you leave now, you will lose all of your changes.'
              }
              buttonClass="rounded-2xl"
              actionButtons={[
                {
                  text: 'Keep editing',
                  textColour: 'secondary',
                  colour: 'secondary',
                  type: 'outlined',
                  onClick: () => setDisplayFormIsDirty(false),
                  leadingIcon: 'XIcon',
                },
                {
                  text: 'Discard changes',
                  textColour: 'white',
                  colour: 'secondary',
                  type: 'filled',
                  onClick: () => {
                    props.closeDialog(true);
                  },
                  leadingIcon: 'TrashIcon',
                },
              ]}
            />
          </Dialog>
        </div>
      </>
    );
  };

  return (
    <article>
      <div className="mx-auto mt-5 max-w-5xl">{getComponent()}</div>
      <Button
        className="mr-6 mt-3 w-full rounded"
        type="filled"
        color="secondary"
        disabled={!isValid || isIdentificationInUse}
        isLoading={loading}
        onClick={handleSubmit(onSave)}
      >
        <SaveIcon color="white" className="mr-6 h-6 w-6" />
        <Typography
          type="help"
          color="white"
          text="Save and invite user"
        ></Typography>
      </Button>
    </article>
  );
}
