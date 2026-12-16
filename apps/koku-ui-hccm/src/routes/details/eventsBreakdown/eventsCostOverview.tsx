import type { Report } from 'api/reports/report';
import React from 'react';
import { useSelector } from 'react-redux';
import type { CostOverviewStateProps } from 'routes/details/components/costOverview';
import { CostOverviewBase } from 'routes/details/components/costOverview';
import { eventsCostOverviewSelectors } from 'store/breakdown/costOverview/eventsCostOverview';
import type { RootState } from 'store/rootReducer';

interface EventsCostOverviewOwnProps {
  currency?: string;
  groupBy?: string;
  queryStateName: string;
  report: Report;
}

type EventsCostOverviewProps = EventsCostOverviewOwnProps;

// Cost overview tab inside the Events breakdown page. Displays Sankey cost breakdown and dimension summary cards.
const EventsCostOverview: React.FC<EventsCostOverviewProps> = ({ currency, groupBy, queryStateName, report }) => {
  const { selectWidgets, widgets } = useMapToProps();

  // Render
  return (
    <CostOverviewBase
      currency={currency}
      groupBy={groupBy}
      queryStateName={queryStateName}
      report={report}
      selectWidgets={selectWidgets}
      widgets={widgets}
    />
  );
};

const useMapToProps = (): CostOverviewStateProps => {
  const selectWidgets = useSelector((state: RootState) => eventsCostOverviewSelectors.selectWidgets(state));
  const widgets = useSelector((state: RootState) => eventsCostOverviewSelectors.selectCurrentWidgets(state));

  return {
    selectWidgets,
    widgets,
  };
};

export { EventsCostOverview };
