import { ForecastPathsType, ForecastType } from 'api/forecasts/forecast';
import { ReportPathsType, ReportType } from 'api/reports/report';
import messages from 'locales/messages';
import { routes } from 'routes';
import {
  ComputedReportItemType,
  ComputedReportItemValueType,
  DatumType,
} from 'routes/components/charts/common/chartDatum';
import { ComputedForecastItemType } from 'routes/components/charts/common/chartDatumForecast';
import { DashboardChartType, type DashboardWidget } from 'store/dashboard/common/dashboardCommon';
import { formatCurrency, formatUnits } from 'utils/format';
import { formatPath } from 'utils/paths';

import { EventsDashboardTab } from './eventsDashboardCommon';

let currentId = 0;
const getId = () => currentId++;

export const costSummaryWidget: DashboardWidget = {
  availableTabs: [
    EventsDashboardTab.services,
    EventsDashboardTab.tenants,
    EventsDashboardTab.projects,
    EventsDashboardTab.meters,
  ],
  chartFormatter: formatCurrency,
  chartName: 'eventsCostChart',
  chartType: DashboardChartType.dailyTrend,
  currentTab: EventsDashboardTab.services,
  details: {
    costKey: messages.cost,
    showHorizontal: true,
    viewAllPath: formatPath(routes.eventsDetails.path),
  },
  forecastPathsType: ForecastPathsType.events,
  forecastType: ForecastType.cost,
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportType: ReportType.cost,
  tabsFilter: {
    limit: 3,
  },
  titleKey: messages.eventsCostTitle,
  trend: {
    computedForecastItem: ComputedForecastItemType.cost,
    computedReportItem: ComputedReportItemType.cost,
    computedReportItemValue: ComputedReportItemValueType.total,
    dailyTitleKey: messages.eventsDailyCostTrendTitle,
    datumType: DatumType.cumulative,
    titleKey: messages.eventsCostTrendTitle,
  },
};

export const infrastructureWidget: DashboardWidget = {
  chartFormatter: formatCurrency,
  chartName: 'eventsInfrastructureChart',
  chartType: DashboardChartType.trend,
  details: {
    costKey: messages.cost,
    showUnits: true,
  },
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportType: ReportType.cost,
  titleKey: messages.eventsInfrastructureTitle,
  trend: {
    computedReportItem: ComputedReportItemType.infrastructure,
    computedReportItemValue: ComputedReportItemValueType.total,
    datumType: DatumType.cumulative,
    titleKey: messages.dashboardCumulativeCostComparison,
  },
};

export const supplementaryWidget: DashboardWidget = {
  chartFormatter: formatCurrency,
  chartName: 'eventsSupplementaryChart',
  chartType: DashboardChartType.trend,
  details: {
    costKey: messages.cost,
    showUnits: true,
  },
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportType: ReportType.cost,
  titleKey: messages.eventsSupplementaryTitle,
  trend: {
    computedReportItem: ComputedReportItemType.supplementary,
    computedReportItemValue: ComputedReportItemValueType.total,
    datumType: DatumType.cumulative,
    titleKey: messages.dashboardCumulativeCostComparison,
  },
};

export const usageWidget: DashboardWidget = {
  chartFormatter: formatUnits,
  chartName: 'eventsUsageChart',
  chartType: DashboardChartType.trend,
  details: {
    costKey: messages.cost,
    showUnits: true,
    showUsageFirst: true,
    showUsageLegendLabel: true,
    usageKey: messages.usage,
  },
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportType: ReportType.usage,
  titleKey: messages.eventsUsageTitle,
  trend: {
    computedReportItem: ComputedReportItemType.usage,
    computedReportItemValue: ComputedReportItemValueType.total,
    datumType: DatumType.rolling,
    titleKey: messages.dashboardDailyUsageComparison,
  },
};
