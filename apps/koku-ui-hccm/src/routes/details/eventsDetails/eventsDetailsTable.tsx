import 'routes/components/dataTable/dataTable.scss';

import type { Query } from 'api/queries/query';
import type { EventsReport } from 'api/reports/eventsReports';
import { ReportPathsType, ReportType } from 'api/reports/report';
import messages from 'locales/messages';
import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import { Link, useLocation } from 'react-router-dom';
import { routes } from 'routes';
import { DataTable } from 'routes/components/dataTable';
import { styles as tableStyles } from 'routes/components/dataTable/dataTable.styles';
import { EmptyValueState } from 'routes/components/state/emptyValueState';
import { Actions } from 'routes/details/components/actions';
import type { ComputedReportItem } from 'routes/utils/computedReport/getComputedReportItems';
import { getUnsortedComputedReportItems } from 'routes/utils/computedReport/getComputedReportItems';
import { getBreakdownPath } from 'routes/utils/paths';
import { getForDateRangeString, getNoDataForDateRangeString } from 'utils/dates';
import { formatCurrency, formatPercentage } from 'utils/format';
import { formatPath } from 'utils/paths';
import { noPrefix } from 'utils/props';

import { styles } from './eventsDetailsTable.styles';

interface EventsDetailsTableOwnProps {
  breadcrumbPath?: string;
  exclude?: any;
  filterBy?: any;
  groupBy: string;
  groupByTagKey?: string;
  isAllSelected?: boolean;
  isLoading?: boolean;
  onSelect?: (items: ComputedReportItem[], isSelected: boolean) => void;
  onSort?: (sortType: string, isSortAscending: boolean) => void;
  orderBy?: any;
  query?: Query;
  report?: EventsReport;
  reportQueryString: string;
  selectedItems?: ComputedReportItem[];
  timeScopeValue?: number;
}

type EventsDetailsTableProps = EventsDetailsTableOwnProps;

const reportPathsType = ReportPathsType.events;

// Data table in the Events details page. Displays grouped Events cost items, MoM deltas, cost share, and row actions.
const EventsDetailsTable: React.FC<EventsDetailsTableProps> = ({
  breadcrumbPath,
  exclude,
  filterBy,
  groupBy,
  groupByTagKey,
  isAllSelected,
  isLoading,
  onSelect,
  onSort,
  orderBy,
  query,
  report,
  reportQueryString,
  selectedItems,
  timeScopeValue,
}) => {
  const intl = useIntl();
  const location = useLocation();
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);

  // Getters
  const getActions = (item: ComputedReportItem, isDisabled: boolean) => (
    <Actions
      dateFilter="timeScope"
      groupBy={groupBy}
      isDisabled={isDisabled}
      item={item}
      reportPathsType={reportPathsType}
      reportQueryString={reportQueryString}
      reportType={ReportType.cost}
      timeScopeValue={timeScopeValue}
    />
  );

  const getMonthOverMonthCost = (item: ComputedReportItem, index: number) => {
    const value = formatCurrency(Math.abs(item.cost.total.value - item.delta_value), item.cost.total.units);
    const percentage = item.delta_percent !== null ? formatPercentage(Math.abs(item.delta_percent)) : 0;

    const showPercentage = !(percentage === 0 || percentage === '0.00');
    const showValue = item.delta_percent !== null;

    let iconOverride;
    if (showPercentage) {
      iconOverride = 'iconOverride';
      if (item.delta_percent !== null && item.delta_value < 0) {
        iconOverride += ' decrease';
      }
      if (item.delta_percent !== null && item.delta_value > 0) {
        iconOverride += ' increase';
      }
    }

    if (!showValue) {
      return getNoDataForDateRangeString(undefined, timeScopeValue === -2 ? 2 : 1, timeScopeValue === -2);
    }

    return (
      <div className="monthOverMonthOverride">
        <div className={iconOverride} key={`month-over-month-cost-${index}`}>
          {showPercentage ? intl.formatMessage(messages.percent, { value: percentage }) : <EmptyValueState />}
          {showPercentage && item.delta_percent !== null && item.delta_value > 0 && (
            <span className="fa fa-sort-up" key={`month-over-month-icon-${index}`} style={tableStyles.infoArrow} />
          )}
          {showPercentage && item.delta_percent !== null && item.delta_value < 0 && (
            <span className="fa fa-sort-down" key={`month-over-month-icon-${index}`} style={styles.infoArrowDesc} />
          )}
        </div>
        <div key={`month-over-month-info-${index}`} style={tableStyles.infoDescription}>
          {getForDateRangeString(value, undefined, timeScopeValue === -2 ? 2 : 1, timeScopeValue === -2)}
        </div>
      </div>
    );
  };

  const getTotalCost = (item: ComputedReportItem, index: number) => {
    const cost = report?.meta?.total?.cost?.total ? report.meta.total.cost.total.value : 0;
    const percentValue = cost === 0 ? cost.toFixed(2) : ((item.cost.total.value / cost) * 100).toFixed(2);

    return (
      <>
        {formatCurrency(item.cost.total.value, item.cost.total.units)}
        <div key={`total-cost-${index}`} style={tableStyles.infoDescription}>
          {intl.formatMessage(messages.percentOfCost, { value: percentValue })}
        </div>
      </>
    );
  };

  const initDatum = () => {
    if (!report) {
      return;
    }

    const newRows = [];
    const computedItems = getUnsortedComputedReportItems({
      idKey: (groupByTagKey ? groupByTagKey : groupBy) as any,
      report,
    });

    const newColumns = groupByTagKey
      ? [
          { name: '' },
          { name: intl.formatMessage(messages.tagNames) },
          { name: intl.formatMessage(messages.monthOverMonthChange) },
          {
            name: intl.formatMessage(messages.cost),
            orderBy: 'cost',
            style: tableStyles.costColumn,
            ...(computedItems.length && { isSortable: true }),
          },
          { name: '' },
        ]
      : [
          { name: '' },
          {
            name: intl.formatMessage(messages.detailsResourceNames, { value: groupBy }),
            orderBy: groupBy,
            ...(computedItems.length && { isSortable: true }),
          },
          { name: intl.formatMessage(messages.monthOverMonthChange) },
          {
            name: intl.formatMessage(messages.cost),
            orderBy: 'cost',
            style: tableStyles.costColumn,
            ...(computedItems.length && { isSortable: true }),
          },
          { name: '' },
        ];

    computedItems.forEach((item, index) => {
      const cost = getTotalCost(item, index);
      const label = item?.label !== null ? item.label : '';
      const monthOverMonth = getMonthOverMonthCost(item, index);
      const isDisabled = label === `${noPrefix}${groupBy}` || label === `${noPrefix}${groupByTagKey}`;
      const desc = item?.id !== item.label ? <div style={tableStyles.infoDescription}>{item.id}</div> : null;
      const actions = getActions(item, isDisabled);

      const name = isDisabled ? (
        (label as any)
      ) : (
        <Link
          state={{
            ...(location?.state || {}),
            detailsState: {
              ...(query || {}),
            },
          }}
          to={getBreakdownPath({
            basePath: formatPath(routes.eventsBreakdown.path),
            breadcrumbPath,
            description: item.id,
            groupBy,
            id: item.id,
            title: label.toString(),
          })}
        >
          {label}
        </Link>
      );

      newRows.push({
        cells: [
          {},
          {
            value: (
              <>
                {name}
                {desc}
              </>
            ),
          },
          { value: monthOverMonth },
          { style: tableStyles.managedColumn, value: cost },
          { value: actions },
        ],
        isOpen: false,
        item,
        selected: isAllSelected || (selectedItems && selectedItems.find(val => val.id === item.id) !== undefined),
        selectionDisabled: isDisabled,
      });
    });

    const filteredColumns = (newColumns as any[]).filter(column => !column.hidden);
    const filteredRows = newRows.map(({ ...row }) => {
      row.cells = row.cells.filter(cell => !cell.hidden);
      return row;
    });

    setColumns(filteredColumns);
    setRows(filteredRows);
  };

  // Effects
  useEffect(() => {
    initDatum();
  }, [groupBy, groupByTagKey, intl, isAllSelected, report, selectedItems, timeScopeValue]);

  // Render
  return (
    <DataTable
      columns={columns}
      exclude={exclude}
      filterBy={filterBy}
      isActionsCell
      isLoading={isLoading}
      isSelectable
      onSelect={onSelect}
      onSort={onSort}
      orderBy={orderBy}
      rows={rows}
    />
  );
};

export { EventsDetailsTable };
export type { EventsDetailsTableProps };
