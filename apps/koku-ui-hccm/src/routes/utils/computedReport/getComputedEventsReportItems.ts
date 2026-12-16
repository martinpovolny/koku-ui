import type { EventsQuery } from 'api/queries/eventsQuery';
import type { EventsReport, EventsReportItem } from 'api/reports/eventsReports';

import type { ComputedReportItemsParams } from './getComputedReportItems';

export interface ComputedEventsReportItemsParams extends ComputedReportItemsParams<EventsReport, EventsReportItem> {}

export function getIdKeyForGroupBy(groupBy: EventsQuery['group_by'] = {}): ComputedEventsReportItemsParams['idKey'] {
  if (groupBy.service) {
    return 'service';
  }
  if (groupBy.tenant) {
    return 'tenant';
  }
  if (groupBy.project) {
    return 'project';
  }
  if (groupBy.meter) {
    return 'meter';
  }
  if (groupBy.catalog_item) {
    return 'catalog_item';
  }
  if (groupBy.instance_type) {
    return 'instance_type';
  }
  if (groupBy.user) {
    return 'user';
  }
  return 'date';
}
