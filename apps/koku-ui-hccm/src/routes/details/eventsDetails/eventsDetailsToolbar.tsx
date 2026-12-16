import type { ToolbarLabelGroup } from '@patternfly/react-core';
import type { EventsQuery } from 'api/queries/eventsQuery';
import { getQuery } from 'api/queries/eventsQuery';
import { ResourcePathsType } from 'api/resources/resource';
import type { Tag } from 'api/tags/tag';
import { TagPathsType, TagType } from 'api/tags/tag';
import messages from 'locales/messages';
import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import type { AnyAction } from 'redux';
import type { ThunkDispatch } from 'redux-thunk';
import { DataToolbar } from 'routes/components/dataToolbar';
import type { ComputedReportItem } from 'routes/utils/computedReport/getComputedReportItems';
import type { Filter } from 'routes/utils/filter';
import type { FetchStatus } from 'store/common';
import type { RootState } from 'store/rootReducer';
import { tagActions, tagSelectors } from 'store/tags';
import { tagKey } from 'utils/props';

interface EventsDetailsToolbarOwnProps {
  groupBy: string;
  isAllSelected?: boolean;
  isBulkSelectDisabled?: boolean;
  isDisabled?: boolean;
  isExportDisabled?: boolean;
  itemsPerPage?: number;
  itemsTotal?: number;
  onBulkSelect: (action: string) => void;
  onExportClicked: () => void;
  onFilterAdded: (filter: Filter) => void;
  onFilterRemoved: (filter: Filter) => void;
  pagination?: React.ReactNode;
  query?: EventsQuery;
  selectedItems?: ComputedReportItem[];
  timeScopeValue?: number;
}

export interface EventsDetailsToolbarMapProps {
  timeScopeValue?: number;
}

export interface EventsDetailsToolbarStateProps {
  tagQueryString?: string;
  tagReport?: Tag;
  tagReportFetchStatus?: FetchStatus;
}

type EventsDetailsToolbarProps = EventsDetailsToolbarOwnProps;

const tagPathsType = TagPathsType.events;
const tagType = TagType.tag;

// Filter and action toolbar in the Events details page. Wraps DataToolbar with Events filter categories and tags.
const EventsDetailsToolbar: React.FC<EventsDetailsToolbarProps> = ({
  groupBy,
  isAllSelected,
  isBulkSelectDisabled,
  isDisabled,
  isExportDisabled,
  itemsPerPage,
  itemsTotal,
  onBulkSelect,
  onExportClicked,
  onFilterAdded,
  onFilterRemoved,
  pagination,
  query,
  selectedItems,
  timeScopeValue,
}) => {
  const intl = useIntl();
  const dispatch: ThunkDispatch<RootState, any, AnyAction> = useDispatch();
  const { tagQueryString, tagReport } = useMapToProps({ timeScopeValue });
  const [categoryOptions, setCategoryOptions] = useState<ToolbarLabelGroup[]>([]);

  // Getters
  const getCategoryOptions = (): ToolbarLabelGroup[] => {
    const options = [
      { key: 'service', name: intl.formatMessage(messages.filterByValues, { value: 'service' }) },
      { key: 'tenant', name: intl.formatMessage(messages.filterByValues, { value: 'tenant' }) },
      { key: 'project', name: intl.formatMessage(messages.filterByValues, { value: 'project' }) },
      { key: 'meter', name: intl.formatMessage(messages.filterByValues, { value: 'meter' }) },
      { key: 'catalog_item', name: intl.formatMessage(messages.filterByValues, { value: 'catalog_item' }) },
      { key: 'instance_type', name: intl.formatMessage(messages.filterByValues, { value: 'instance_type' }) },
      { key: 'user', name: intl.formatMessage(messages.filterByValues, { value: 'user' }) },
    ];

    if (tagReport?.data?.length) {
      options.push({ key: tagKey, name: intl.formatMessage(messages.filterByValues, { value: tagKey }) });
    }
    return options;
  };

  // Effects
  useEffect(() => {
    setCategoryOptions(getCategoryOptions());
  }, [intl, tagReport]);

  useEffect(() => {
    dispatch(tagActions.fetchTag(tagPathsType, tagType, tagQueryString));
  }, [dispatch, tagQueryString]);

  // Render
  return (
    <DataToolbar
      categoryOptions={categoryOptions}
      groupBy={groupBy}
      isAllSelected={isAllSelected}
      isBulkSelectDisabled={isBulkSelectDisabled}
      isDisabled={isDisabled}
      isExportDisabled={isExportDisabled}
      itemsPerPage={itemsPerPage}
      itemsTotal={itemsTotal}
      onBulkSelect={onBulkSelect}
      onExportClicked={onExportClicked}
      onFilterAdded={onFilterAdded}
      onFilterRemoved={onFilterRemoved}
      pagination={pagination}
      query={query}
      resourcePathsType={ResourcePathsType.events}
      selectedItems={selectedItems}
      showBulkSelect
      showCriteria
      showExport
      showFilter
      tagPathsType={tagPathsType}
      tagReport={tagReport}
      timeScopeValue={timeScopeValue}
    />
  );
};

const useMapToProps = ({ timeScopeValue = -1 }: EventsDetailsToolbarMapProps): EventsDetailsToolbarStateProps => {
  const tagQueryString = getQuery({
    filter: {
      time_scope_value: timeScopeValue,
    },
    key_only: true,
    limit: 1000,
  });

  const tagReport = useSelector((state: RootState) =>
    tagSelectors.selectTag(state, tagPathsType, tagType, tagQueryString)
  );
  const tagReportFetchStatus = useSelector((state: RootState) =>
    tagSelectors.selectTagFetchStatus(state, tagPathsType, tagType, tagQueryString)
  );

  return {
    tagQueryString,
    tagReport,
    tagReportFetchStatus,
  };
};

export { EventsDetailsToolbar };
export type { EventsDetailsToolbarProps };
