import type { EventsFilters, EventsQuery } from 'api/queries/eventsQuery';
import { getQuery } from 'api/queries/eventsQuery';
import type { DashboardWidget } from 'store/dashboard/common/dashboardCommon';

export const eventsDashboardStateKey = 'eventsDashboard';
export const eventsDashboardDefaultFilters: EventsFilters = {
  resolution: 'daily',
  time_scope_units: 'month',
  time_scope_value: -1,
};
export const eventsDashboardTabFilters: EventsFilters = {
  ...eventsDashboardDefaultFilters,
  limit: 3,
};

export const enum EventsDashboardTab {
  meters = 'meters',
  projects = 'projects',
  services = 'services',
  tenants = 'tenants',
}

export function getGroupByForTab(widget: DashboardWidget): EventsQuery['group_by'] {
  switch (widget.currentTab) {
    case EventsDashboardTab.services:
      return { service: '*' };
    case EventsDashboardTab.tenants:
      return { tenant: '*' };
    case EventsDashboardTab.projects:
      return { project: '*' };
    case EventsDashboardTab.meters:
      return { meter: '*' };
    default:
      return {};
  }
}

export function getQueryForWidget(filter: EventsFilters = eventsDashboardDefaultFilters, props?) {
  const query: EventsQuery = {
    filter,
    ...(props ? props : {}),
  };
  return getQuery(query);
}

export function getQueryForWidgetTabs(
  widget: DashboardWidget,
  filter: EventsFilters = eventsDashboardDefaultFilters,
  props?
) {
  const group_by = getGroupByForTab(widget);
  const newFilter = {
    ...JSON.parse(JSON.stringify(filter)),
  };
  const query: EventsQuery = {
    filter: newFilter,
    group_by,
    ...(props ? props : {}),
  };
  return getQuery(query);
}
