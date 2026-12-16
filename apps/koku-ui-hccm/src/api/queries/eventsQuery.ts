import * as utils from './query';

export interface EventsFilters extends utils.Filters {
  catalog_item?: string;
  instance_type?: string;
  meter?: string;
  project?: string;
  tenant?: string;
  user?: string;
}

type EventsGroupByValue = string | string[];

interface EventsGroupBys {
  catalog_item?: EventsGroupByValue;
  instance_type?: EventsGroupByValue;
  meter?: EventsGroupByValue;
  project?: EventsGroupByValue;
  service?: EventsGroupByValue;
  tenant?: EventsGroupByValue;
  user?: EventsGroupByValue;
}

interface EventsOrderBys {
  catalog_item?: string;
  cost?: string;
  instance_type?: string;
  meter?: string;
  project?: string;
  service?: string;
  tenant?: string;
  usage?: string;
  user?: string;
}

export interface EventsQuery extends utils.Query {
  delta?: string;
  filter?: EventsFilters;
  group_by?: EventsGroupBys;
  order_by?: EventsOrderBys;
}

// filter_by props are converted and returned with logical OR/AND prefix
export function getQuery(query: EventsQuery) {
  return utils.getQuery(query);
}

// filter_by props are not converted
export function getQueryRoute(query: EventsQuery) {
  return utils.getQueryRoute(query);
}

export function parseQuery<T = any>(query: string): T {
  return utils.parseQuery(query);
}
