import { ProviderType } from 'api/providers';
import { getProvidersQuery } from 'api/queries/providersQuery';
import type { Query } from 'api/queries/query';
import { getQuery, parseQuery } from 'api/queries/query';
import { ReportPathsType, ReportType } from 'api/reports/report';
import { TagPathsType } from 'api/tags/tag';
import messages from 'locales/messages';
import React, { useCallback } from 'react';
import { useIntl } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import type { AnyAction } from 'redux';
import type { ThunkDispatch } from 'redux-thunk';
import { routes } from 'routes';
import type { BreakdownStateProps } from 'routes/details/components/breakdown';
import { BreakdownBase } from 'routes/details/components/breakdown';
import { getGroupById, getGroupByValue } from 'routes/utils/groupBy';
import { filterProviders } from 'routes/utils/providers';
import { getQueryState } from 'routes/utils/queryState';
import { getTimeScopeValue } from 'routes/utils/timeScope';
import { providersQuery, providersSelectors } from 'store/providers';
import { reportActions, reportSelectors } from 'store/reports';
import type { RootState } from 'store/rootReducer';
import { formatPath } from 'utils/paths';
import { breadcrumbPathKey, breakdownDescKey, breakdownTitleKey } from 'utils/props';
import { getCurrency } from 'utils/sessionStorage';

import { EventsCostOverview } from './eventsCostOverview';
import { EventsHistoricalData } from './eventsHistoricalData';

export interface EventsBreakdownMapProps {
  queryFromRoute: Query;
  queryState: Query;
}

export type EventsBreakdownStateProps = BreakdownStateProps;

const detailsURL = formatPath(routes.eventsDetails.path);
const queryStateName = 'detailsState';
const reportPathsType = ReportPathsType.events;
const reportType = ReportType.cost;

// Breakdown screen for a selected Events dimension item. Shows Cost overview and Historical data tabs.
const EventsBreakdown: React.FC = () => {
  const intl = useIntl();
  const location = useLocation();
  const dispatch: ThunkDispatch<RootState, any, AnyAction> = useDispatch();

  const queryFromRoute = parseQuery<Query>(location.search);
  const queryState = getQueryState(location, queryStateName);
  const stateProps = useMapToProps({ queryFromRoute, queryState });

  // Handlers
  const handleFetchReport = useCallback(
    (pathsType: ReportPathsType, type: ReportType, queryString: string) =>
      dispatch(reportActions.fetchReport(pathsType, type, queryString)) as any,
    [dispatch]
  );

  // Render
  return (
    <BreakdownBase
      {...stateProps}
      emptyStateTitle={intl.formatMessage(messages.eventsDetailsTitle)}
      fetchReport={handleFetchReport}
    />
  );
};

const useMapToProps = ({ queryFromRoute, queryState }: EventsBreakdownMapProps): EventsBreakdownStateProps => {
  const groupBy = getGroupById(queryFromRoute);
  const groupByValue = getGroupByValue(queryFromRoute);
  const currency = getCurrency();
  const isFilterByExact = groupBy && groupByValue !== '*';
  const timeScopeValue = getTimeScopeValue(queryState);

  const query = { ...queryFromRoute };
  const reportQuery = {
    currency,
    exclude: {
      ...(queryState?.exclude && queryState.exclude),
    },
    filter: {
      resolution: 'monthly',
      time_scope_units: 'month',
      time_scope_value: timeScopeValue,
    },
    filter_by: {
      ...(queryState?.filter_by && queryState.filter_by),
      ...(isFilterByExact && {
        [groupBy]: undefined,
        [`exact:${groupBy}`]: groupByValue,
      }),
    },
    group_by: {
      ...(groupBy && { [groupBy]: isFilterByExact ? '*' : groupByValue }),
    },
  };

  const reportQueryString = getQuery(reportQuery);
  const providersQueryString = getProvidersQuery(providersQuery);

  const report = useSelector((state: RootState) =>
    reportSelectors.selectReport(state, reportPathsType, reportType, reportQueryString)
  );
  const reportError = useSelector((state: RootState) =>
    reportSelectors.selectReportError(state, reportPathsType, reportType, reportQueryString)
  );
  const reportFetchStatus = useSelector((state: RootState) =>
    reportSelectors.selectReportFetchStatus(state, reportPathsType, reportType, reportQueryString)
  );

  const providers = useSelector((state: RootState) =>
    providersSelectors.selectProviders(state, ProviderType.all, providersQueryString)
  );
  const providersError = useSelector((state: RootState) =>
    providersSelectors.selectProvidersError(state, ProviderType.all, providersQueryString)
  );
  const providersFetchStatus = useSelector((state: RootState) =>
    providersSelectors.selectProvidersFetchStatus(state, ProviderType.all, providersQueryString)
  );

  return {
    breadcrumbPath: queryFromRoute?.[breadcrumbPathKey] || formatPath(routes.eventsDetails.path),
    costOverviewComponent: (
      <EventsCostOverview currency={currency} groupBy={groupBy} queryStateName={queryStateName} report={report} />
    ),
    currency,
    description: queryFromRoute[breakdownDescKey],
    detailsURL,
    groupBy,
    groupByValue,
    historicalDataComponent: (
      <EventsHistoricalData currency={currency} queryStateName={queryStateName} timeScopeValue={timeScopeValue} />
    ),
    providers: filterProviders(providers, ProviderType.events),
    providersError,
    providersFetchStatus,
    query,
    queryStateName,
    report,
    reportError,
    reportFetchStatus,
    reportPathsType,
    reportQueryString,
    reportType,
    tagPathsType: TagPathsType.events,
    timeScopeValue,
    title: queryFromRoute[breakdownTitleKey] ? queryFromRoute[breakdownTitleKey] : groupByValue,
  };
};

export default EventsBreakdown;
