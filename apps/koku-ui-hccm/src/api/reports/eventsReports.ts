import { axiosInstance } from 'api';

import type { Report, ReportData, ReportItem, ReportItemValue, ReportMeta, ReportValue } from './report';
import { ReportType } from './report';

export interface EventsReportItem extends ReportItem {
  catalog_item?: string;
  instance_type?: string;
  meter?: string;
  project?: string;
  project_name?: string;
  service?: string;
  tenant?: string;
  tenant_name?: string;
  user?: string;
}

export interface GroupByCatalogItemData extends Omit<EventsReportData, 'catalog_items'> {
  catalog_item: string;
}

export interface GroupByInstanceTypeData extends Omit<EventsReportData, 'instance_types'> {
  instance_type: string;
}

export interface GroupByMeterData extends Omit<EventsReportData, 'meters'> {
  meter: string;
}

export interface GroupByProjectData extends Omit<EventsReportData, 'projects'> {
  project: string;
}

export interface GroupByServiceData extends Omit<EventsReportData, 'services'> {
  service: string;
}

export interface GroupByTenantData extends Omit<EventsReportData, 'tenants'> {
  tenant: string;
}

export interface GroupByUserData extends Omit<EventsReportData, 'users'> {
  user: string;
}

export interface EventsReportData extends ReportData {
  catalog_items?: GroupByCatalogItemData[];
  instance_types?: GroupByInstanceTypeData[];
  meters?: GroupByMeterData[];
  projects?: GroupByProjectData[];
  services?: GroupByServiceData[];
  tenants?: GroupByTenantData[];
  users?: GroupByUserData[];
}

export interface EventsReportMeta extends ReportMeta {
  total?: {
    cost?: ReportItemValue;
    infrastructure?: ReportItemValue;
    supplementary?: ReportItemValue;
    usage?: ReportValue;
  };
}

export interface EventsReport extends Report {
  meta: EventsReportMeta;
  data: EventsReportData[];
}

export const ReportTypePaths: Partial<Record<ReportType, string>> = {
  [ReportType.cost]: 'reports/events/costs/',
  [ReportType.usage]: 'reports/events/usage/',
};

export function runReport(reportType: ReportType, query: string) {
  const path = ReportTypePaths[reportType];
  return axiosInstance.get<EventsReport>(`${path}?${query}`);
}
