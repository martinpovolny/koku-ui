import React, { useCallback } from 'react';
import { useIntl } from 'react-intl';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import type { AnyAction } from 'redux';
import type { ThunkDispatch } from 'redux-thunk';
import type { DashboardWidgetOwnProps, DashboardWidgetStateProps } from 'routes/overview/components';
import { DashboardWidgetBase } from 'routes/overview/components';
import type { ComputedEventsReportItemsParams } from 'routes/utils/computedReport/getComputedEventsReportItems';
import { eventsDashboardActions, eventsDashboardSelectors, EventsDashboardTab } from 'store/dashboard/eventsDashboard';
import { forecastSelectors } from 'store/forecasts';
import { reportSelectors } from 'store/reports';
import type { RootState } from 'store/rootReducer';
import { getCurrency } from 'utils/sessionStorage';

export interface EventsDashboardWidgetMapProps {
  widgetId?: number;
}

export type EventsDashboardWidgetStateProps = DashboardWidgetStateProps;

type EventsDashboardWidgetProps = DashboardWidgetOwnProps;

export const getIdKeyForTab = (tab: EventsDashboardTab): ComputedEventsReportItemsParams['idKey'] => {
  switch (tab) {
    case EventsDashboardTab.meters:
      return 'meter';
    case EventsDashboardTab.projects:
      return 'project';
    case EventsDashboardTab.services:
      return 'service';
    case EventsDashboardTab.tenants:
      return 'tenant';
  }
};

// Individual widget card in the Events overview dashboard. Connects Redux report/forecast state to DashboardWidgetBase.
const EventsDashboardWidget: React.FC<EventsDashboardWidgetProps> = ({ widgetId }) => {
  const intl = useIntl();
  const dispatch: ThunkDispatch<RootState, any, AnyAction> = useDispatch();
  const stateProps = useMapToProps({ widgetId });

  // Handlers
  const handleFetchForecasts = useCallback(
    (id: number) => {
      dispatch(eventsDashboardActions.fetchWidgetForecasts(id));
    },
    [dispatch]
  );

  const handleFetchReports = useCallback(
    (id: number) => {
      dispatch(eventsDashboardActions.fetchWidgetReports(id));
    },
    [dispatch]
  );

  const handleUpdateTab = useCallback(
    (id: number, tab: EventsDashboardTab) => {
      dispatch(eventsDashboardActions.changeWidgetTab(id, tab));
    },
    [dispatch]
  );

  // Render
  return (
    <DashboardWidgetBase
      {...stateProps}
      fetchForecasts={handleFetchForecasts}
      fetchReports={handleFetchReports}
      intl={intl}
      updateTab={handleUpdateTab}
      widgetId={widgetId}
    />
  );
};

const useMapToProps = ({ widgetId }: EventsDashboardWidgetMapProps): EventsDashboardWidgetStateProps => {
  return useSelector((state: RootState) => {
    const widget = eventsDashboardSelectors.selectWidget(state, widgetId);
    const queries = eventsDashboardSelectors.selectWidgetQueries(state, widgetId);

    return {
      ...widget,
      currency: getCurrency(),
      getIdKeyForTab,
      ...(widget.forecastPathsType &&
        widget.forecastType && {
          forecast: forecastSelectors.selectForecast(
            state,
            widget.forecastPathsType,
            widget.forecastType,
            queries.forecast
          ),
          forecastError: forecastSelectors.selectForecastError(
            state,
            widget.forecastPathsType,
            widget.forecastType,
            queries.forecast
          ),
          forecastFetchStatus: forecastSelectors.selectForecastFetchStatus(
            state,
            widget.forecastPathsType,
            widget.forecastType,
            queries.forecast
          ),
        }),
      ...(widget.reportPathsType &&
        widget.reportType && {
          currentReport: reportSelectors.selectReport(
            state,
            widget.reportPathsType,
            widget.reportType,
            queries.current
          ),
          currentReportError: reportSelectors.selectReportError(
            state,
            widget.reportPathsType,
            widget.reportType,
            queries.current
          ),
          currentReportFetchStatus: reportSelectors.selectReportFetchStatus(
            state,
            widget.reportPathsType,
            widget.reportType,
            queries.current
          ),
          previousReport: reportSelectors.selectReport(
            state,
            widget.reportPathsType,
            widget.reportType,
            queries.previous
          ),
          previousReportError: reportSelectors.selectReportError(
            state,
            widget.reportPathsType,
            widget.reportType,
            queries.previous
          ),
          previousReportFetchStatus: reportSelectors.selectReportFetchStatus(
            state,
            widget.reportPathsType,
            widget.reportType,
            queries.previous
          ),
          tabsReport: reportSelectors.selectReport(state, widget.reportPathsType, widget.reportType, queries.tabs),
          tabsReportError: reportSelectors.selectReportError(
            state,
            widget.reportPathsType,
            widget.reportType,
            queries.tabs
          ),
          tabsReportFetchStatus: reportSelectors.selectReportFetchStatus(
            state,
            widget.reportPathsType,
            widget.reportType,
            queries.tabs
          ),
        }),
    };
  }, shallowEqual);
};

export { EventsDashboardWidget };
