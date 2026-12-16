import React from 'react';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { DashboardBase } from 'routes/overview/components';
import type { DashboardStateProps } from 'routes/overview/components/dashboardBase';
import { eventsDashboardSelectors } from 'store/dashboard/eventsDashboard';
import type { RootState } from 'store/rootReducer';

import { EventsDashboardWidget } from './eventsDashboardWidget';

interface EventsDashboardOwnProps {
  currency?: string;
}

type EventsDashboardProps = EventsDashboardOwnProps;

// Events overview dashboard. Renders cost summary, infrastructure, supplementary, and usage widgets.
const EventsDashboard: React.FC<EventsDashboardProps> = ({ currency }) => {
  const intl = useIntl();
  const { selectWidgets, widgets } = useMapToProps();

  // Render
  return (
    <DashboardBase
      currency={currency}
      DashboardWidget={EventsDashboardWidget}
      intl={intl}
      selectWidgets={selectWidgets}
      widgets={widgets}
    />
  );
};

const useMapToProps = (): DashboardStateProps => {
  const selectWidgets = useSelector((state: RootState) => eventsDashboardSelectors.selectWidgets(state));
  const widgets = useSelector((state: RootState) => eventsDashboardSelectors.selectCurrentWidgets(state));

  return {
    selectWidgets,
    widgets,
  };
};

export { EventsDashboard };
