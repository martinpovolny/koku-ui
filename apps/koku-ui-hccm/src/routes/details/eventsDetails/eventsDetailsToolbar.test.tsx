jest.unmock('react-intl');

import { render, screen } from '@testing-library/react';
import React from 'react';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { applyMiddleware, createStore } from 'redux';
import { thunk } from 'redux-thunk';
import EventsBreakdown from 'routes/details/eventsBreakdown';
import { EventsDashboard } from 'routes/overview/eventsDashboard';
import { FetchStatus } from 'store/common';
import { rootReducer } from 'store/rootReducer';

import EventsDetails from './eventsDetails';

jest.mock('routes/details/components/costBreakdownChart', () => ({
  CostBreakdownChart: () => <div data-testid="mock-cost-breakdown-chart" />,
}));

jest.mock('store/tags', () => {
  const actual = jest.requireActual('store/tags');
  return {
    ...actual,
    tagActions: {
      ...actual.tagActions,
      fetchTag: jest.fn(() => ({ type: 'MOCK_FETCH_EVENTS_TAG' })),
    },
  };
});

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

jest.mock('store/forecasts', () => {
  const actual = jest.requireActual('store/forecasts');
  return {
    ...actual,
    forecastActions: {
      ...actual.forecastActions,
      fetchForecast: jest.fn(() => ({ type: 'MOCK_FETCH_EVENTS_FORECAST' })),
    },
  };
});

function createEventsStore() {
  const baseState = rootReducer(undefined, { type: '@@INIT' } as any);
  const providersQueryKey = 'all--limit=1000&offset=0';
  const providersData: any = {
    data: [
      {
        current_month_data: false,
        has_data: true,
        id: 'events-1',
        name: 'Cost Events',
        previous_month_data: true,
        source_type: 'Events',
        uuid: 'events-uuid-1',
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
  return createStore(() => state, applyMiddleware(thunk as any));
}

describe('Events real mount regression tests', () => {
  test('mounts real EventsDetails with unmocked DataToolbar, header, and table without throwing', () => {
    const store = createEventsStore();
    render(
      <Provider store={store}>
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={['/events']}>
            <EventsDetails />
          </MemoryRouter>
        </IntlProvider>
      </Provider>
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Events');
  });

  test('mounts real EventsDashboard without throwing', () => {
    const store = createEventsStore();
    render(
      <Provider store={store}>
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={['/']}>
            <EventsDashboard currency="USD" />
          </MemoryRouter>
        </IntlProvider>
      </Provider>
    );

    expect(screen.getAllByText(/Events/i).length).toBeGreaterThan(0);
  });

  test('mounts real EventsBreakdown without throwing', () => {
    const store = createEventsStore();
    render(
      <Provider store={store}>
        <IntlProvider locale="en">
          <MemoryRouter initialEntries={['/events/breakdown?group_by[service]=compute_instance']}>
            <EventsBreakdown />
          </MemoryRouter>
        </IntlProvider>
      </Provider>
    );

    expect(screen.getByText('compute_instance')).toBeInTheDocument();
  });
});
