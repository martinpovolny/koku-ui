import type { RootState } from 'store/rootReducer';

import { eventsCostOverviewStateKey } from './eventsCostOverviewCommon';

export const selectEventsCostOverviewState = (state: RootState) => state[eventsCostOverviewStateKey];

export const selectWidgets = (state: RootState) => selectEventsCostOverviewState(state).widgets;

export const selectWidget = (state: RootState, id: number) => selectWidgets(state)[id];

export const selectCurrentWidgets = (state: RootState) => selectEventsCostOverviewState(state).currentWidgets;
