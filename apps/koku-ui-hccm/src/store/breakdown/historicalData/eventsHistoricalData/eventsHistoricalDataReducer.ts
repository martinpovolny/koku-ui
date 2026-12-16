import type { HistoricalDataWidget } from 'store/breakdown/historicalData/common/historicalDataCommon';

import { costWidget, usageWidget } from './eventsHistoricalDataWidgets';

export type EventsHistoricalDataState = Readonly<{
  widgets: Record<number, HistoricalDataWidget>;
  currentWidgets: number[];
}>;

export const defaultState: EventsHistoricalDataState = {
  currentWidgets: [costWidget.id, usageWidget.id],
  widgets: {
    [costWidget.id]: costWidget,
    [usageWidget.id]: usageWidget,
  },
};

export function eventsHistoricalDataReducer(state = defaultState): EventsHistoricalDataState {
  return state;
}
