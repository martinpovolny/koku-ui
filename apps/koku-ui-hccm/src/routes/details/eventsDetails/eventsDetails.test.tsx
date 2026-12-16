import { render, screen } from '@testing-library/react';
import { ForecastTypePaths } from 'api/forecasts/eventsForecast';
import { ForecastType } from 'api/forecasts/forecast';
import { ProviderType } from 'api/providers';
import { ReportTypePaths } from 'api/reports/eventsReports';
import { ReportType } from 'api/reports/report';
import { ResourceTypePaths } from 'api/resources/eventsResource';
import { ResourceType } from 'api/resources/resource';
import { TagTypePaths } from 'api/tags/eventsTags';
import { TagType } from 'api/tags/tag';
import type { UserAccess } from 'api/userAccess';
import { UserAccessType } from 'api/userAccess';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createStore } from 'redux';
import { getIdKeyForGroupBy } from 'routes/utils/computedReport/getComputedEventsReportItems';
import { getUnsortedComputedReportItems } from 'routes/utils/computedReport/getComputedReportItems';
import { filterProviders } from 'routes/utils/providers';
import {
  eventsCostOverviewReducer,
  eventsCostOverviewStateKey,
  eventsCostOverviewWidgets,
} from 'store/breakdown/costOverview/eventsCostOverview';
import {
  eventsHistoricalDataReducer,
  eventsHistoricalDataStateKey,
  eventsHistoricalDataWidgets,
} from 'store/breakdown/historicalData/eventsHistoricalData';
import { FetchStatus } from 'store/common';
import {
  eventsDashboardActions,
  eventsDashboardReducer,
  eventsDashboardStateKey,
  EventsDashboardTab,
  eventsDashboardWidgets,
} from 'store/dashboard/eventsDashboard';
import { rootReducer } from 'store/rootReducer';
import { hasEventsAccess, isEventsAvailable } from 'utils/userAccess';

import EventsDetails from './eventsDetails';

jest.mock('./eventsDetailsHeader', () => ({
  EventsDetailsHeader: ({ groupBy }) => <div data-testid="events-details-header">{groupBy}</div>,
}));

jest.mock('./eventsDetailsTable', () => ({
  EventsDetailsTable: ({ groupBy, report }) => (
    <div data-testid="events-details-table">
      {groupBy}:{report?.meta?.count ?? 0}
    </div>
  ),
}));

jest.mock('./eventsDetailsToolbar', () => ({
  EventsDetailsToolbar: ({ groupBy }) => <div data-testid="events-details-toolbar">{groupBy}</div>,
}));

jest.mock('routes/components/export', () => ({
  ExportModal: () => null,
}));

jest.mock('store/reports', () => {
  const actual = jest.requireActual('store/reports');
  return {
    ...actual,
    reportActions: {
      ...actual.reportActions,
      fetchReport: jest.fn(() => ({ type: 'MOCK_FETCH_EVENTS_REPORT' })),
    },
  };
});

describe('Events perspective', () => {
  test('maps Events API endpoint paths accurately', () => {
    expect(ReportTypePaths[ReportType.cost]).toBe('reports/events/costs/');
    expect(ReportTypePaths[ReportType.usage]).toBe('reports/events/usage/');
    expect(ForecastTypePaths[ForecastType.cost]).toBe('forecasts/events/costs/');
    expect(TagTypePaths[TagType.tag]).toBe('tags/events/');
    expect(ResourceTypePaths[ResourceType.tenant]).toBe('resource-types/events-tenants/');
    expect(ResourceTypePaths[ResourceType.project]).toBe('resource-types/events-projects/');
    expect(ResourceTypePaths[ResourceType.service]).toBe('resource-types/events-services/');
    expect(ResourceTypePaths[ResourceType.meter]).toBe('resource-types/events-meters/');
    expect(ResourceTypePaths[ResourceType.catalogItem]).toBe('resource-types/events-catalog-items/');
    expect(ResourceTypePaths[ResourceType.instanceType]).toBe('resource-types/events-instance-types/');
    expect(ResourceTypePaths[ResourceType.user]).toBe('resource-types/events-users/');
  });

  test('resolves Events group_by id keys and tenant/project display names', () => {
    expect(getIdKeyForGroupBy({ service: '*' })).toBe('service');
    expect(getIdKeyForGroupBy({ tenant: '*' })).toBe('tenant');
    expect(getIdKeyForGroupBy({ project: '*' })).toBe('project');
    expect(getIdKeyForGroupBy({ meter: '*' })).toBe('meter');
    expect(getIdKeyForGroupBy({ catalog_item: '*' })).toBe('catalog_item');
    expect(getIdKeyForGroupBy({ instance_type: '*' })).toBe('instance_type');
    expect(getIdKeyForGroupBy({ user: '*' })).toBe('user');
    expect(getIdKeyForGroupBy({})).toBe('date');

    const report: any = {
      data: [
        {
          date: '2026-11',
          tenants: [
            {
              tenant: 'tenant-alpha',
              values: [
                {
                  cost: { total: { units: 'USD', value: 120 } },
                  date: '2026-11',
                  tenant: 'tenant-alpha',
                  tenant_name: 'Alpha Corp',
                },
              ],
            },
          ],
        },
      ],
      meta: { count: 1, group_by: { tenant: ['*'] } },
    };
    const items = getUnsortedComputedReportItems({ idKey: 'tenant' as any, report });
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe('tenant-alpha');
    expect(items[0].label).toBe('Alpha Corp');
  });

  test('handles Events userAccess and provider filtering', () => {
    const userAccess: UserAccess = {
      data: [{ access: true, type: UserAccessType.events, write: false }],
      meta: { count: 1 },
    };
    const providers: any = {
      data: [
        { current_month_data: false, has_data: true, name: 'Cost Events', previous_month_data: true, source_type: 'Events' },
        { current_month_data: true, has_data: true, name: 'OCP', previous_month_data: true, source_type: 'OCP' },
      ],
      meta: { count: 2 },
    };

    const eventsProviders = filterProviders(providers, ProviderType.events);
    expect(eventsProviders.meta.count).toBe(1);
    expect(hasEventsAccess(userAccess)).toBe(true);
    expect(isEventsAvailable(userAccess, eventsProviders)).toBe(true);
  });

  test('updates dashboard widget tab and initializes breakdown reducers', () => {
    const initial = eventsDashboardReducer(undefined, { type: '@@INIT' } as any);
    expect(initial.currentWidgets).toHaveLength(4);
    const updated = eventsDashboardReducer(
      initial,
      eventsDashboardActions.setWidgetTab({
        id: eventsDashboardWidgets.costSummaryWidget.id,
        tab: EventsDashboardTab.tenants,
      })
    );
    expect(updated.widgets[eventsDashboardWidgets.costSummaryWidget.id].currentTab).toBe(EventsDashboardTab.tenants);

    const overviewState = eventsCostOverviewReducer(undefined);
    expect(overviewState.currentWidgets).toContain(eventsCostOverviewWidgets.costBreakdownWidget.id);
    expect(eventsCostOverviewStateKey).toBe('eventsCostOverview');
    expect(eventsDashboardStateKey).toBe('eventsDashboard');

    const historicalState = eventsHistoricalDataReducer(undefined);
    expect(historicalState.currentWidgets).toContain(eventsHistoricalDataWidgets.usageWidget.id);
    expect(eventsHistoricalDataStateKey).toBe('eventsHistoricalData');
  });

  test('renders EventsDetails with header, toolbar, and table when Events data exists', () => {
    const baseState = rootReducer(undefined, { type: '@@INIT' } as any);
    const providersQueryKey = 'all--limit=1000&offset=0';
    const providersData: any = {
      data: [
        {
          current_month_data: false,
          has_data: true,
          name: 'Cost Events',
          previous_month_data: true,
          source_type: 'Events',
        },
      ],
      meta: { count: 1 },
    };
    const state = {
      ...baseState,
      providers: {
        ...baseState.providers,
        byId: new Map([[providersQueryKey, providersData]]),
        fetchStatus: new Map([[providersQueryKey, FetchStatus.complete]]),
      },
    };
    const store = createStore(() => state);

    render(
      <Provider store={store}>
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={['/events']}>
            <EventsDetails />
          </MemoryRouter>
        </IntlProvider>
      </Provider>
    );

    expect(screen.getByTestId('events-details-header')).toHaveTextContent('service');
    expect(screen.getByTestId('events-details-toolbar')).toHaveTextContent('service');
    expect(screen.getByTestId('events-details-table')).toHaveTextContent('service:0');
  });
});
