import { Flex, FlexItem, Title, TitleSizes } from '@patternfly/react-core';
import type { Providers } from 'api/providers';
import { ProviderType } from 'api/providers';
import { getProvidersQuery } from 'api/queries/providersQuery';
import type { Query } from 'api/queries/query';
import type { EventsReport } from 'api/reports/eventsReports';
import { TagPathsType } from 'api/tags/tag';
import type { AxiosError } from 'axios';
import { ExportsLink } from 'components/drawers';
import messages from 'locales/messages';
import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { Currency } from 'routes/components/currency';
import { DateRange } from 'routes/components/dateRange';
import { GroupBy } from 'routes/components/groupBy';
import { ProviderDetailsModal } from 'routes/details/components/providerStatus';
import type { ComputedEventsReportItemsParams } from 'routes/utils/computedReport/getComputedEventsReportItems';
import { getIdKeyForGroupBy } from 'routes/utils/computedReport/getComputedEventsReportItems';
import { getCurrentDateRangeType } from 'routes/utils/dateRange';
import { filterProviders } from 'routes/utils/providers';
import type { FetchStatus } from 'store/common';
import { FeatureToggleSelectors } from 'store/featureToggle';
import { providersQuery, providersSelectors } from 'store/providers';
import type { RootState } from 'store/rootReducer';
import { getSinceDateRangeString } from 'utils/dates';
import { formatCurrency } from 'utils/format';

import { styles } from './eventsDetailsHeader.styles';

interface EventsDetailsHeaderOwnProps {
  currency?: string;
  groupBy?: string;
  isCurrentMonthData?: boolean;
  isPreviousMonthData?: boolean;
  onCurrencySelect: (value: string) => void;
  onDateRangeSelect: (value: string) => void;
  onGroupBySelect: (value: string) => void;
  query?: Query;
  report?: EventsReport;
  timeScopeValue?: number;
}

export interface EventsDetailsHeaderMapProps {
  // No external query parameters required
}

export interface EventsDetailsHeaderStateProps {
  isExportsToggleEnabled?: boolean;
  providers?: Providers;
  providersError?: AxiosError;
  providersFetchStatus?: FetchStatus;
}

type EventsDetailsHeaderProps = EventsDetailsHeaderOwnProps;

const groupByOptions: {
  label: string;
  value: ComputedEventsReportItemsParams['idKey'];
}[] = [
  { label: 'service', value: 'service' },
  { label: 'tenant', value: 'tenant' },
  { label: 'project', value: 'project' },
  { label: 'meter', value: 'meter' },
  { label: 'catalog_item', value: 'catalog_item' },
  { label: 'instance_type', value: 'instance_type' },
  { label: 'user', value: 'user' },
];

const tagPathsType = TagPathsType.events;

// Header section for the Events details page. Displays title, currency, provider status, group-by selector, date range, and total cost.
const EventsDetailsHeader: React.FC<EventsDetailsHeaderProps> = ({
  currency,
  groupBy,
  isCurrentMonthData,
  isPreviousMonthData,
  onCurrencySelect,
  onDateRangeSelect,
  onGroupBySelect,
  report,
  timeScopeValue,
}) => {
  const intl = useIntl();
  const [currentDateRangeType, setCurrentDateRangeType] = useState<string>(() =>
    getCurrentDateRangeType(timeScopeValue)
  );
  const { isExportsToggleEnabled, providers, providersError } = useMapToProps();

  const showContent = Boolean(report && !providersError && providers?.meta?.count > 0);
  const hasCost = report?.meta?.total?.cost?.total;

  // Handlers
  const handleOnDateRangeSelect = (value: string) => {
    setCurrentDateRangeType(value);
    if (onDateRangeSelect) {
      onDateRangeSelect(value);
    }
  };

  // Effects
  useEffect(() => {
    setCurrentDateRangeType(getCurrentDateRangeType(timeScopeValue));
  }, [timeScopeValue]);

  // Render
  return (
    <header>
      <Flex justifyContent={{ default: 'justifyContentSpaceBetween' }}>
        <FlexItem>
          <Title headingLevel="h1" size={TitleSizes['2xl']} style={styles.title}>
            {intl.formatMessage(messages.eventsDetailsTitle)}
          </Title>
        </FlexItem>
        <FlexItem style={styles.exportContainer}>
          <Currency currency={currency} onSelect={onCurrencySelect} />
          {isExportsToggleEnabled && <ExportsLink />}
        </FlexItem>
      </Flex>
      <Flex justifyContent={{ default: 'justifyContentSpaceBetween' }} style={styles.perspectiveContainer}>
        <FlexItem>
          <Flex>
            <FlexItem style={styles.status}>
              <ProviderDetailsModal providerType={ProviderType.events} />
            </FlexItem>
          </Flex>
          <Flex>
            <FlexItem>
              <GroupBy
                getIdKeyForGroupBy={getIdKeyForGroupBy}
                groupBy={groupBy}
                isDisabled={!showContent}
                onSelect={onGroupBySelect}
                options={groupByOptions}
                showTags
                tagPathsType={tagPathsType}
                timeScopeValue={timeScopeValue}
              />
            </FlexItem>
            <FlexItem>
              <DateRange
                dateRangeType={currentDateRangeType}
                isCurrentMonthData={isCurrentMonthData}
                isDisabled={!showContent}
                isPreviousMonthData={isPreviousMonthData}
                onSelect={handleOnDateRangeSelect}
              />
            </FlexItem>
          </Flex>
        </FlexItem>
        <FlexItem>
          {showContent && (
            <>
              <Title headingLevel="h2" size={TitleSizes['4xl']} style={styles.costValue}>
                {formatCurrency(
                  hasCost ? report.meta.total.cost.total.value : 0,
                  hasCost ? report.meta.total.cost.total.units : 'USD'
                )}
              </Title>
              <div style={styles.dateTitle}>
                {getSinceDateRangeString(undefined, timeScopeValue === -2 ? 1 : 0, true)}
              </div>
            </>
          )}
        </FlexItem>
      </Flex>
    </header>
  );
};

const useMapToProps = (): EventsDetailsHeaderStateProps => {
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
  const isExportsToggleEnabled = useSelector((state: RootState) =>
    FeatureToggleSelectors.selectIsExportsToggleEnabled(state)
  );

  return {
    isExportsToggleEnabled,
    providers: filterProviders(providers, ProviderType.events),
    providersError,
    providersFetchStatus,
  };
};

export { EventsDetailsHeader };
export type { EventsDetailsHeaderProps };
