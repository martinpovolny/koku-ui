import type { DashboardWidget } from 'store/dashboard/common/dashboardCommon';
import type { ActionType } from 'typesafe-actions';
import { getType } from 'typesafe-actions';

import { setWidgetTab } from './eventsDashboardActions';
import { costSummaryWidget, infrastructureWidget, supplementaryWidget, usageWidget } from './eventsDashboardWidgets';

export type EventsDashboardAction = ActionType<typeof setWidgetTab>;

export type EventsDashboardState = Readonly<{
  widgets: Record<number, DashboardWidget>;
  currentWidgets: number[];
}>;

export const defaultState: EventsDashboardState = {
  currentWidgets: [costSummaryWidget.id, infrastructureWidget.id, supplementaryWidget.id, usageWidget.id],
  widgets: {
    [costSummaryWidget.id]: costSummaryWidget,
    [infrastructureWidget.id]: infrastructureWidget,
    [supplementaryWidget.id]: supplementaryWidget,
    [usageWidget.id]: usageWidget,
  },
};

export function eventsDashboardReducer(state = defaultState, action: EventsDashboardAction): EventsDashboardState {
  switch (action.type) {
    case getType(setWidgetTab):
      return {
        ...state,
        widgets: {
          ...state.widgets,
          [action.payload.id]: {
            ...state.widgets[action.payload.id],
            currentTab: action.payload.tab,
          },
        },
      };
    default:
      return state;
  }
}
