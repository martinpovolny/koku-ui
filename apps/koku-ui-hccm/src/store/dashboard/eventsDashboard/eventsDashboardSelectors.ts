import type { RootState } from 'store/rootReducer';
import { getCurrency } from 'utils/sessionStorage';

import {
  eventsDashboardDefaultFilters,
  eventsDashboardStateKey,
  eventsDashboardTabFilters,
  getQueryForWidget,
  getQueryForWidgetTabs,
} from './eventsDashboardCommon';

export const selectEventsDashboardState = (state: RootState) => state[eventsDashboardStateKey];

export const selectWidgets = (state: RootState) => selectEventsDashboardState(state).widgets;

export const selectWidget = (state: RootState, id: number) => selectWidgets(state)[id];

export const selectCurrentWidgets = (state: RootState) => selectEventsDashboardState(state).currentWidgets;

export const selectWidgetQueries = (state: RootState, id: number) => {
  const widget = selectWidget(state, id);

  const filter = {
    ...eventsDashboardDefaultFilters,
    ...(widget.filter ? widget.filter : {}),
  };
  const tabsFilter = {
    ...eventsDashboardTabFilters,
    ...(widget.tabsFilter ? widget.tabsFilter : {}),
  };
  const props = {
    currency: getCurrency(),
  };

  return {
    current: getQueryForWidget(filter, props),
    forecast: getQueryForWidget({}, { limit: 31, ...props }),
    previous: getQueryForWidget(
      {
        ...(filter as any),
        time_scope_value: -2,
      },
      props
    ),
    tabs: getQueryForWidgetTabs(
      widget,
      {
        ...(tabsFilter as any),
        resolution: 'monthly',
      },
      props
    ),
  };
};
