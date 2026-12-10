import { useEffect } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { ClinicsRoutes } from '../../../../routes/app.routes';
import SubNavigationLink from '../../../../components/sub-navigation-link/sub-navigation-link';
import { useQuery } from '@apollo/client/react/hooks/useQuery';
import { GetTenantContext } from '@ecdlink/graphql';
import { TenantType } from '../../../../utils/constants';
import ROUTES from '../../../../routes/app.routes-constants';

export function ClinicsAdminView() {
  const location = useLocation();

  const { data } = useQuery(GetTenantContext, {
    fetchPolicy: 'cache-and-network',
  });

  const getNavigationItems = () => {
    if (
      data &&
      data.tenantContext &&
      data.tenantContext.tenantType === TenantType.ChwConnect
    ) {
      return [
        {
          name: 'Clinics',
          href: ROUTES.CLINICS.ALL_CLINICS,
        },
        {
          name: 'Leagues',
          href: ROUTES.CLINICS.LEAGUES.ROOT,
        },
        {
          name: 'Districts',
          href: ROUTES.CLINICS.DISTRICTS,
        },
        {
          name: 'Sub-districts',
          href: ROUTES.CLINICS.SUB_DISTRICTS,
        },
      ];
    }
  };

  const navigation = getNavigationItems();

  const history = useHistory();

  const routesToHideSubNavigation = [
    ROUTES.CLINICS.LEAGUES.VIEW_LEAGUE_SEASON.ROOT,
    ROUTES.CLINICS.LEAGUES.LEAGUE_MANAGEMENT.ROOT,
    ROUTES.CLINICS.VIEW_CLINICS,
  ];

  const isToHideSubNavigation = routesToHideSubNavigation.some((route) =>
    location.pathname.includes(route)
  );

  useEffect(() => {
    // Redirect unknown clinic paths to the default tab. Nested routes under a
    // valid tab (e.g. /clinics/leagues/view-season from notifications) must be
    // allowed through — exact-match-only rejected them and bounced to Clinics.
    async function init() {
      const navigationItems = getNavigationItems();
      if (!navigationItems?.length) {
        return;
      }

      const pathname = location.pathname;
      const isValidRoute =
        navigationItems.some(
          (route) =>
            pathname === route.href || pathname.startsWith(`${route.href}/`)
        ) ||
        pathname === ROUTES.CLINICS.VIEW_CLINICS ||
        pathname.startsWith(`${ROUTES.CLINICS.VIEW_CLINICS}/`);

      if (!isValidRoute) {
        history.push(navigationItems[0].href);
      }
    }

    init()?.catch(console.error);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      {location?.pathname?.includes(ROUTES.CLINICS.ROOT) &&
        !isToHideSubNavigation && (
          <div className="flex justify-center bg-white">
            {navigation?.map((item) => (
              <div
                key={item?.href}
                className={
                  data?.tenantContext.tenantType === TenantType.ChwConnect
                    ? 'w-3/12 '
                    : 'w-full'
                }
              >
                <SubNavigationLink
                  key={`${item.name}-${new Date().getTime()}`}
                  item={item}
                ></SubNavigationLink>
              </div>
            ))}
          </div>
        )}
      <div className={`${isToHideSubNavigation ? 'px-8 py-4' : 'p-8'}`}>
        <ClinicsRoutes />
      </div>
    </>
  );
}

export default ClinicsAdminView;
