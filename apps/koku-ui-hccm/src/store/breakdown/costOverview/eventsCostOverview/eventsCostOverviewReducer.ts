import type { CostOverviewWidget } from 'store/breakdown/costOverview/common/costOverviewCommon';

import {
  costBreakdownWidget,
  meterSummaryWidget,
  projectSummaryWidget,
  serviceSummaryWidget,
  tenantSummaryWidget,
} from './eventsCostOverviewWidgets';

export type EventsCostOverviewState = Readonly<{
  widgets: Record<number, CostOverviewWidget>;
  currentWidgets: number[];
}>;

export const defaultState: EventsCostOverviewState = {
  currentWidgets: [
    costBreakdownWidget.id,
    serviceSummaryWidget.id,
    tenantSummaryWidget.id,
    projectSummaryWidget.id,
    meterSummaryWidget.id,
  ],
  widgets: {
    [costBreakdownWidget.id]: costBreakdownWidget,
    [serviceSummaryWidget.id]: serviceSummaryWidget,
    [tenantSummaryWidget.id]: tenantSummaryWidget,
    [projectSummaryWidget.id]: projectSummaryWidget,
    [meterSummaryWidget.id]: meterSummaryWidget,
  },
};

export function eventsCostOverviewReducer(state = defaultState): EventsCostOverviewState {
  return state;
}
