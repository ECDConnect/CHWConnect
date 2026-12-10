import { useQuery } from '@apollo/client';
import {
  GetAllPortalClinics,
  GetGrafanaAuthToken,
  settingDashboardTeamLead,
} from '@ecdlink/graphql';
import { useState, useEffect, useRef } from 'react';
import { LoadingSpinner, TabItem, TabList } from '@ecdlink/ui';

const REFRESH_BEFORE_EXPIRY_MS = 60_000;
const REFRESH_RETRY_MS = 30_000;

type GrafanaAuthTokenQuery = {
  grafanaAuthToken?: {
    token?: string | null;
    expiresAt?: string | null;
  } | null;
};

const getEndOfQuarterMonthName = (date: Date): string => {
  // Get the current month (0 = January, 11 = December)
  const dateMonth = date.getMonth();
  const dateYear = date.getFullYear();

  // Determine the end month of the quarter
  let endMonth: Date | undefined = undefined;

  if (dateMonth <= 2) {
    // Q1: Jan, Feb, Mar
    endMonth = new Date(dateYear, 2, 1); // March
  } else if (dateMonth <= 5) {
    // Q2: Apr, May, Jun
    endMonth = new Date(dateYear, 5, 1); // June
  } else if (dateMonth <= 8) {
    // Q3: Jul, Aug, Sep
    endMonth = new Date(dateYear, 8, 1); // September
  } else {
    // Q4: Oct, Nov, Dec
    endMonth = new Date(dateYear, 11, 1); // December
  }

  // Return the name of the month
  return endMonth?.toLocaleString('default', { month: 'long' });
};

const normalizeDashboardTemplate = (template: string): string =>
  template.replace(/&&+/g, '&');

const withGrafanaAuthToken = (url: string, token: string): string => {
  const queryIndex = url.indexOf('?');
  const path = queryIndex === -1 ? url : url.slice(0, queryIndex);
  const query = queryIndex === -1 ? '' : url.slice(queryIndex + 1);
  const parts = query
    .split('&')
    .filter((part) => part.length > 0 && !part.startsWith('auth_token='));
  parts.push(`auth_token=${encodeURIComponent(token)}`);
  return `${path}?${parts.join('&')}`;
};

export default function GrafanaDashboard() {
  const [selectedClinic, setSelectedClinic] = useState<TabItem | undefined>(
    undefined
  );
  const [dashboardUrlTemplate, setDashboardUrlTemplate] = useState<string>();
  const [dashboardUrl, setDashboardUrl] = useState<string>();
  const [navigation, setNavigation] = useState<TabItem[]>([]);

  const { data: settingsData } = useQuery(settingDashboardTeamLead, {
    fetchPolicy: 'cache-and-network',
  });

  // INFO: Same endpoint because the backend filters the clinics based on the user's role
  const { data, loading } = useQuery(GetAllPortalClinics, {
    fetchPolicy: 'cache-and-network',
  });

  const {
    data: tokenData,
    loading: tokenLoading,
    error: tokenError,
    refetch: refetchToken,
  } = useQuery<GrafanaAuthTokenQuery>(GetGrafanaAuthToken, {
    fetchPolicy: 'network-only',
  });

  const token = tokenData?.grafanaAuthToken?.token ?? undefined;
  const expiresAt = tokenData?.grafanaAuthToken?.expiresAt;
  const refetchTokenRef = useRef(refetchToken);
  refetchTokenRef.current = refetchToken;

  useEffect(() => {
    if (!data || !data.allPortalClinics) return;

    const clinics = data.allPortalClinics;

    const navigation =
      clinics?.map(
        (clinic): TabItem => ({
          title: clinic?.name ?? '',
          initActive: false,
          id: clinic?.id,
        })
      ) ?? [];

    setNavigation(navigation);
    setSelectedClinic(navigation.length >= 1 ? navigation[0] : undefined);
  }, [data]);

  useEffect(() => {
    if (!settingsData || !settingsData?.settings?.Dashboards?.TeamLead) return;
    setDashboardUrlTemplate(settingsData.settings.Dashboards.TeamLead);
  }, [settingsData]);

  useEffect(() => {
    const expiresMs = expiresAt ? new Date(expiresAt).getTime() : Number.NaN;
    const hasExpiry = Number.isFinite(expiresMs);
    if (!hasExpiry && !tokenError) return;

    const remaining = hasExpiry
      ? expiresMs - Date.now() - REFRESH_BEFORE_EXPIRY_MS
      : 0;
    // A clock skew, an already-due token, or a failed first fetch must not tight-loop.
    const delay = remaining > 0 ? remaining : REFRESH_RETRY_MS;
    const timer = window.setTimeout(() => {
      refetchTokenRef.current();
    }, delay);

    return () => window.clearTimeout(timer);
  }, [expiresAt, tokenError]);

  useEffect(() => {
    if (!selectedClinic || !dashboardUrlTemplate || !token) {
      setDashboardUrl('');
      return;
    }

    const quarterMonth = getEndOfQuarterMonthName(new Date());
    const clinic = encodeURIComponent(selectedClinic.title);
    const quarter = encodeURIComponent(quarterMonth);
    const url = normalizeDashboardTemplate(dashboardUrlTemplate)
      .replace('{clinic}', clinic)
      .replace('{quarter}', quarter);

    setDashboardUrl(withGrafanaAuthToken(url, token));
  }, [dashboardUrlTemplate, selectedClinic, token]);

  const waiting = loading || (tokenLoading && !token);

  return (
    <>
      <div className={`mt-16 ${waiting ? '' : 'hidden'}`}>
        <LoadingSpinner
          size="medium"
          backgroundColor="secondary"
          spinnerColor="adminPortalBg"
        />
      </div>
      <>
        <TabList
          className={`w-full overflow-y-hidden bg-white ${
            waiting ? 'hidden' : ''
          }`}
          activeTabClassName=" bg-infoBb text-secondary border-b-secondary border-b-4 items-center flex justify-center"
          tabItems={navigation}
          tabSelected={(tab) => setSelectedClinic(tab)}
        />
        <div
          className={`bg-adminPortalBg w-full rounded-b-2xl p-4 ${
            waiting ? 'hidden' : ''
          }`}
        >
          <div className="h-full">
            {tokenError && !token ? (
              <p className="text-sm text-gray-500">
                The dashboard could not be opened. Try again in a moment.
              </p>
            ) : null}
            <div className="hidden sm:block">
              {dashboardUrl ? (
                <iframe
                  title="Grafana Dashboard"
                  className="dashboard-container w-full"
                  src={dashboardUrl}
                  width={`100%`}
                  height={`100%`}
                  referrerPolicy="no-referrer"
                ></iframe>
              ) : null}
            </div>
          </div>
        </div>
      </>
    </>
  );
}
