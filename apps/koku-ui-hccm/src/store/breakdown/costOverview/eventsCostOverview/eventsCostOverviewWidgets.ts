import { ReportPathsType, ReportType } from 'api/reports/report';
import type { CostOverviewWidget } from 'store/breakdown/costOverview/common/costOverviewCommon';
import { CostOverviewWidgetType } from 'store/breakdown/costOverview/common/costOverviewCommon';
import { tagPrefix } from 'utils/props';

let currentId = 0;
const getId = () => currentId++;

export const costBreakdownWidget: CostOverviewWidget = {
  chartName: 'costBreakdownWidget',
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportType: ReportType.cost,
  type: CostOverviewWidgetType.costBreakdown,
};

export const serviceSummaryWidget: CostOverviewWidget = {
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportSummary: {
    reportGroupBy: 'service',
  },
  reportType: ReportType.cost,
  showWidgetOnGroupBy: ['catalog_item', 'instance_type', 'meter', 'project', 'tenant', 'user', tagPrefix],
  type: CostOverviewWidgetType.reportSummary,
};

export const tenantSummaryWidget: CostOverviewWidget = {
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportSummary: {
    reportGroupBy: 'tenant',
  },
  reportType: ReportType.cost,
  showWidgetOnGroupBy: ['catalog_item', 'instance_type', 'meter', 'project', 'service', 'user', tagPrefix],
  type: CostOverviewWidgetType.reportSummary,
};

export const projectSummaryWidget: CostOverviewWidget = {
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportSummary: {
    reportGroupBy: 'project',
  },
  reportType: ReportType.cost,
  showWidgetOnGroupBy: ['catalog_item', 'instance_type', 'meter', 'service', 'tenant', 'user', tagPrefix],
  type: CostOverviewWidgetType.reportSummary,
};

export const meterSummaryWidget: CostOverviewWidget = {
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportSummary: {
    reportGroupBy: 'meter',
  },
  reportType: ReportType.cost,
  showWidgetOnGroupBy: ['catalog_item', 'instance_type', 'project', 'service', 'tenant', 'user', tagPrefix],
  type: CostOverviewWidgetType.reportSummary,
};
