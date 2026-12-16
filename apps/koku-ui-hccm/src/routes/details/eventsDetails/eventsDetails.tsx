import { Alert, Card, CardBody, PageSection, Pagination, PaginationVariant } from '@patternfly/react-core';
import type { Providers } from 'api/providers';
import { ProviderType } from 'api/providers';
import type { EventsQuery } from 'api/queries/eventsQuery';
import { getQuery, parseQuery } from 'api/queries/eventsQuery';
import { getProvidersQuery } from 'api/queries/providersQuery';
import type { EventsReport } from 'api/reports/eventsReports';
import { ReportPathsType, ReportType } from 'api/reports/report';
import type { AxiosError } from 'axios';
import messages from 'locales/messages';
import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import type { AnyAction } from 'redux';
import type { ThunkDispatch } from 'redux-thunk';
import { routes } from 'routes';
import { ExportModal } from 'routes/components/export';
import { Loading } from 'routes/components/page/loading';
import { NoData } from 'routes/components/page/noData';
import { NoProviders } from 'routes/components/page/noProviders';
import { NotAvailable } from 'routes/components/page/notAvailable';
import { LoadingState } from 'routes/components/state/loadingState';
import { ProviderStatus } from 'routes/details/components/providerStatus';
import { getIdKeyForGroupBy } from 'routes/utils/computedReport/getComputedEventsReportItems';
import type { ComputedReportItem } from 'routes/utils/computedReport/getComputedReportItems';
import { getUnsortedComputedReportItems } from 'routes/utils/computedReport/getComputedReportItems';
import { DateRangeType } from 'routes/utils/dateRange';
import { getGroupByTagKey } from 'routes/utils/groupBy';
import { filterProviders, hasCurrentMonthData, hasPreviousMonthData } from 'routes/utils/providers';
import { getRouteForQuery } from 'routes/utils/query';
import {
  handleOnCurrencySelect,
  handleOnFilterAdded,
  handleOnFilterRemoved,
  handleOnPerPageSelect,
  handleOnSetPage,
  handleOnSort,
} from 'routes/utils/queryNavigate';
import { getTimeScopeValue } from 'routes/utils/timeScope';
import { FetchStatus } from 'store/common';
import { providersQuery, providersSelectors } from 'store/providers';
import { reportActions, reportSelectors } from 'store/reports';
import type { RootState } from 'store/rootReducer';
import { getSinceDateRangeString } from 'utils/dates';
import { formatPath } from 'utils/paths';
import { noPrefix, tagPrefix } from 'utils/props';
import { getCurrency } from 'utils/sessionStorage';

import { styles } from './eventsDetails.styles';
import { EventsDetailsHeader } from './eventsDetailsHeader';
import { EventsDetailsTable } from './eventsDetailsTable';
import { EventsDetailsToolbar } from './eventsDetailsToolbar';

export interface EventsDetailsMapProps {
  queryFromRoute: EventsQuery;
}

export interface EventsDetailsStateProps {
  currency?: string;
  isCurrentMonthData?: boolean;
  isPreviousMonthData?: boolean;
  providers?: Providers;
  providersError?: AxiosError;
  providersFetchStatus?: FetchStatus;
  query: EventsQuery;
  report?: EventsReport;
  reportError?: AxiosError;
  reportFetchStatus?: FetchStatus;
  reportQueryString: string;
  timeScopeValue?: number;
}

const baseQuery: EventsQuery = {
  exclude: {},
  filter: {
    limit: 10,
    offset: 0,
  },
  filter_by: {},
  group_by: {
    service: '*',
  },
  order_by: {
    cost: 'desc',
  },
};

const reportPathsType = ReportPathsType.events;
const reportType = ReportType.cost;

// Events details route page. Orchestrates query state, filters, pagination, CSV export, and EventsDetailsTable.
const EventsDetails: React.FC = () => {
  const intl = useIntl();
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const router = { location, navigate, params };
  const dispatch: ThunkDispatch<RootState, any, AnyAction> = useDispatch();

  const [isAllSelected, setIsAllSelected] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<ComputedReportItem[]>([]);

  const queryFromRoute = parseQuery<EventsQuery>(location.search);
  const {
    currency,
    isCurrentMonthData,
    isPreviousMonthData,
    providers,
    providersFetchStatus,
    query,
    report,
    reportError,
    reportFetchStatus,
    reportQueryString,
    timeScopeValue,
  } = useMapToProps({ queryFromRoute });

  const groupById = getIdKeyForGroupBy(query.group_by);
  const groupByTagKey = getGroupByTagKey(query);
  const title = intl.formatMessage(messages.eventsDetailsTitle);

  // Getters
  const getComputedItems = () =>
    getUnsortedComputedReportItems({
      idKey: (groupByTagKey as any) || groupById,
      report,
    });

  const computedItems = getComputedItems();
  const isDisabled = computedItems.length === 0;

  const getExportModal = () => {
    const itemsTotal = report?.meta ? report.meta.count : 0;
    const items = selectedItems.filter(
      item => !(item.label === `${noPrefix}${groupById}` || item.label === `${noPrefix}${groupByTagKey}`)
    );

    return (
      <ExportModal
        count={isAllSelected ? itemsTotal : items.length}
        dateFilter="timeScope"
        exportPathsType={reportPathsType}
        exportQueryString={reportQueryString}
        exportType={reportType}
        groupBy={groupByTagKey ? `${tagPrefix}${groupByTagKey}` : groupById}
        isAllItems={(isAllSelected || selectedItems.length === itemsTotal) && computedItems.length > 0}
        isOpen={isExportModalOpen}
        items={items}
        onClose={handleOnExportModalClose}
        timeScopeValue={timeScopeValue}
      />
    );
  };

  const getPagination = (disabled = false, isBottom = false) => {
    const count = report?.meta ? report.meta.count : 0;
    const limit = report?.meta?.filter?.limit ? report.meta.filter.limit : baseQuery.filter.limit;
    const offset = report?.meta?.filter?.offset ? report.meta.filter.offset : baseQuery.filter.offset;
    const page = Math.trunc(offset / limit + 1);

    return (
      <Pagination
        isCompact={!isBottom}
        isDisabled={disabled}
        itemCount={count}
        onPerPageSelect={(_event, perPage) => handleOnPerPageSelect(query, router, perPage)}
        onSetPage={(_event, pageNumber) => handleOnSetPage(query, router, report, pageNumber)}
        page={page}
        perPage={limit}
        titles={{
          paginationAriaLabel: intl.formatMessage(messages.paginationTitle, {
            placement: isBottom ? 'bottom' : 'top',
            title: intl.formatMessage(messages.events),
          }),
        }}
        variant={isBottom ? PaginationVariant.bottom : PaginationVariant.top}
        widgetId={`pagination${isBottom ? '-bottom' : ''}`}
      />
    );
  };

  const getTable = () => (
    <EventsDetailsTable
      breadcrumbPath={formatPath(`${routes.eventsDetails.path}${location.search}`)}
      exclude={query.exclude}
      filterBy={query.filter_by}
      groupBy={groupByTagKey ? `${tagPrefix}${groupByTagKey}` : groupById}
      groupByTagKey={groupByTagKey}
      isAllSelected={isAllSelected}
      isLoading={reportFetchStatus === FetchStatus.inProgress}
      onSelect={handleOnSelect}
      onSort={(sortType, isSortAscending) => handleOnSort(query, router, sortType, isSortAscending)}
      orderBy={query.order_by}
      query={query}
      report={report}
      reportQueryString={reportQueryString}
      selectedItems={selectedItems}
      timeScopeValue={timeScopeValue}
    />
  );

  const getToolbar = () => {
    const itemsTotal = report?.meta ? report.meta.count : 0;

    return (
      <EventsDetailsToolbar
        groupBy={groupByTagKey ? `${tagPrefix}${groupByTagKey}` : groupById}
        isAllSelected={isAllSelected}
        isDisabled={isDisabled}
        isExportDisabled={isDisabled || (!isAllSelected && selectedItems.length === 0)}
        itemsPerPage={computedItems.length}
        itemsTotal={itemsTotal}
        onBulkSelect={handleOnBulkSelect}
        onExportClicked={handleOnExportModalOpen}
        onFilterAdded={filter => handleOnFilterAdded(query, router, filter)}
        onFilterRemoved={filter => handleOnFilterRemoved(query, router, filter)}
        pagination={getPagination(isDisabled)}
        query={query}
        selectedItems={selectedItems}
        timeScopeValue={timeScopeValue}
      />
    );
  };

  // Handlers
  const handleOnBulkSelect = (action: string) => {
    if (action === 'none') {
      setIsAllSelected(false);
      setSelectedItems([]);
    } else if (action === 'page') {
      const newSelectedItems = [...selectedItems];
      computedItems.forEach(val => {
        if (!newSelectedItems.find(item => item.id === val.id)) {
          newSelectedItems.push(val);
        }
      });
      setIsAllSelected(false);
      setSelectedItems(newSelectedItems);
    } else if (action === 'all') {
      setIsAllSelected(!isAllSelected);
      setSelectedItems([]);
    }
  };

  const handleOnDateRangeSelect = (value: string) => {
    const newQuery = {
      filter: {},
      ...JSON.parse(JSON.stringify(query)),
    };
    newQuery.filter.time_scope_value = value === DateRangeType.previousMonth ? -2 : -1;
    navigate(getRouteForQuery(newQuery, location, true), { replace: true });
  };

  const handleOnExportModalClose = (isOpen: boolean) => {
    setIsExportModalOpen(isOpen);
  };

  const handleOnExportModalOpen = () => {
    setIsExportModalOpen(true);
  };

  const handleOnGroupBySelect = (groupBy: string) => {
    const groupByKey: keyof EventsQuery['group_by'] = groupBy as any;
    const newQuery = {
      ...JSON.parse(JSON.stringify(query)),
      group_by: {
        [groupByKey]: '*',
      },
      order_by: undefined,
    };
    setIsAllSelected(false);
    setSelectedItems([]);
    navigate(getRouteForQuery(newQuery, location, true), { replace: true });
  };

  const handleOnSelect = (items: ComputedReportItem[], isSelected = false) => {
    let newItems = [...(isAllSelected ? computedItems : selectedItems)];
    if (items && items.length > 0) {
      if (isSelected) {
        items.forEach(item => newItems.push(item));
      } else {
        items.forEach(item => {
          newItems = newItems.filter(val => val.id !== item.id);
        });
      }
    }
    setIsAllSelected(false);
    setSelectedItems(newItems);
  };

  // Effects
  useEffect(() => {
    dispatch(reportActions.fetchReport(reportPathsType, reportType, reportQueryString));
  }, [dispatch, reportQueryString]);

  // Render
  if (reportError) {
    return <NotAvailable error={reportError} title={title} />;
  }
  if (providersFetchStatus === FetchStatus.inProgress) {
    return <Loading title={title} />;
  }
  if (providersFetchStatus === FetchStatus.complete) {
    const noProviders = providers && providers.meta && providers.meta.count === 0;
    if (noProviders) {
      return <NoProviders />;
    }
    if (!isCurrentMonthData && !isPreviousMonthData) {
      return <NoData detailsComponent={<ProviderStatus providerType={ProviderType.events} />} title={title} />;
    }
  }

  return (
    <>
      <PageSection style={styles.headerContainer}>
        <EventsDetailsHeader
          currency={currency}
          groupBy={groupById}
          isCurrentMonthData={isCurrentMonthData}
          isPreviousMonthData={isPreviousMonthData}
          onCurrencySelect={() => handleOnCurrencySelect(query, router)}
          onDateRangeSelect={handleOnDateRangeSelect}
          onGroupBySelect={handleOnGroupBySelect}
          query={query}
          report={report}
          timeScopeValue={timeScopeValue}
        />
      </PageSection>
      <PageSection>
        {!isCurrentMonthData && (
          <Alert
            isInline
            style={styles.alert}
            title={intl.formatMessage(messages.noCurrentData, {
              dateRange: getSinceDateRangeString(),
            })}
            variant="info"
          />
        )}
        <Card>
          <CardBody>
            {getToolbar()}
            {getExportModal()}
            {reportFetchStatus === FetchStatus.inProgress ? (
              <LoadingState />
            ) : (
              <>
                {getTable()}
                <div style={styles.paginationContainer}>{getPagination(isDisabled, true)}</div>
              </>
            )}
          </CardBody>
        </Card>
      </PageSection>
    </>
  );
};

const useMapToProps = ({ queryFromRoute }: EventsDetailsMapProps): EventsDetailsStateProps => {
  const currency = getCurrency();
  const providersQueryString = getProvidersQuery(providersQuery);

  const providers = useSelector((state: RootState) =>
    providersSelectors.selectProviders(state, ProviderType.all, providersQueryString)
  );
  const providersError = useSelector((state: RootState) =>
    providersSelectors.selectProvidersError(state, ProviderType.all, providersQueryString)
  );
  const providersFetchStatus = useSelector((state: RootState) =>
    providersSelectors.selectProvidersFetchStatus(state, ProviderType.all, providersQueryString)
  );

  const filteredProviders = filterProviders(providers, ProviderType.events);
  const isCurrentMonthData = hasCurrentMonthData(filteredProviders);

  let timeScopeValue = getTimeScopeValue(queryFromRoute);
  timeScopeValue = Number(!isCurrentMonthData ? -2 : timeScopeValue !== undefined ? timeScopeValue : -1);

  const query: any = {
    ...baseQuery,
    ...queryFromRoute,
    filter: {
      ...baseQuery.filter,
      ...(queryFromRoute?.filter || {}),
      time_scope_value: timeScopeValue,
    },
  };

  const reportQuery = {
    currency,
    delta: 'cost',
    exclude: query.exclude,
    filter: {
      ...query.filter,
      resolution: 'monthly',
      time_scope_units: 'month',
    },
    filter_by: query.filter_by,
    group_by: query.group_by,
    order_by: query.order_by,
  };

  const reportQueryString = getQuery(reportQuery);
  const report = useSelector((state: RootState) =>
    reportSelectors.selectReport(state, reportPathsType, reportType, reportQueryString)
  );
  const reportError = useSelector((state: RootState) =>
    reportSelectors.selectReportError(state, reportPathsType, reportType, reportQueryString)
  );
  const reportFetchStatus = useSelector((state: RootState) =>
    reportSelectors.selectReportFetchStatus(state, reportPathsType, reportType, reportQueryString)
  );

  return {
    currency,
    isCurrentMonthData,
    isPreviousMonthData: hasPreviousMonthData(filteredProviders),
    providers: filteredProviders,
    providersError,
    providersFetchStatus,
    query,
    report,
    reportError,
    reportFetchStatus,
    reportQueryString,
    timeScopeValue,
  };
};

export default EventsDetails;
