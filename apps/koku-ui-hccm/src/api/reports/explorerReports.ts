import type { ReportItem } from './report';

export interface ExplorerReportItem extends ReportItem {
  account?: string;
  account_alias?: string;
  catalog_item?: string;
  cluster?: string;
  gcp_project?: string;
  instance_type?: string;
  meter?: string;
  node?: string;
  org_unit_id?: string;
  payer_tenant_id?: string;
  product_service?: string;
  project?: string;
  project_name?: string;
  region?: string;
  resource_location?: string;
  service?: string;
  service_name?: string;
  subscription_guid?: string;
  tenant?: string;
  tenant_name?: string;
  user?: string;
}
