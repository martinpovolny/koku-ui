import React from 'react';
import { useSelector } from 'react-redux';
import type { HistoricalDataStateProps } from 'routes/details/components/historicalData';
import { HistoricalDataBase } from 'routes/details/components/historicalData';
import { eventsHistoricalDataSelectors } from 'store/breakdown/historicalData/eventsHistoricalData';
import type { RootState } from 'store/rootReducer';

interface EventsHistoricalDataOwnProps {
  currency?: string;
  queryStateName: string;
  timeScopeValue?: number;
}

type EventsHistoricalDataProps = EventsHistoricalDataOwnProps;

// Historical data tab inside the Events breakdown page. Displays daily cost and usage trend charts.
const EventsHistoricalData: React.FC<EventsHistoricalDataProps> = ({ currency, queryStateName, timeScopeValue }) => {
  const { selectWidgets, widgets } = useMapToProps();

  // Render
  return (
    <HistoricalDataBase
      currency={currency}
      queryStateName={queryStateName}
      selectWidgets={selectWidgets}
      timeScopeValue={timeScopeValue}
      widgets={widgets}
    />
  );
};

const useMapToProps = (): HistoricalDataStateProps => {
  const selectWidgets = useSelector((state: RootState) => eventsHistoricalDataSelectors.selectWidgets(state));
  const widgets = useSelector((state: RootState) => eventsHistoricalDataSelectors.selectCurrentWidgets(state));

  return {
    selectWidgets,
    widgets,
  };
};

export { EventsHistoricalData };
