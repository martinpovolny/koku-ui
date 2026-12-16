import { ReportPathsType, ReportType } from 'api/reports/report';
import {
  type HistoricalDataWidget,
  HistoricalDataWidgetType,
} from 'store/breakdown/historicalData/common/historicalDataCommon';

let currentId = 0;
const getId = () => currentId++;

export const costWidget: HistoricalDataWidget = {
  chartName: 'eventsCostChart',
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportType: ReportType.cost,
  type: HistoricalDataWidgetType.trend,
};

export const usageWidget: HistoricalDataWidget = {
  chartName: 'eventsUsageChart',
  id: getId(),
  reportPathsType: ReportPathsType.events,
  reportType: ReportType.usage,
  type: HistoricalDataWidgetType.trend,
};
