import type { RootState } from 'store/rootReducer';

import { eventsHistoricalDataStateKey } from './eventsHistoricalDataCommon';

export const selectEventsHistoricalDataState = (state: RootState) => state[eventsHistoricalDataStateKey];

export const selectWidgets = (state: RootState) => selectEventsHistoricalDataState(state).widgets;

export const selectWidget = (state: RootState, id: number) => selectWidgets(state)[id];

export const selectCurrentWidgets = (state: RootState) => selectEventsHistoricalDataState(state).currentWidgets;
