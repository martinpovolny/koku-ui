import { Flex, FlexItem, Label } from '@patternfly/react-core';
import { ExpandableRowContent, Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import type { CatalogCostReportEntry } from 'api/catalogs';
import messages from 'locales/messages';
import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import { formatCurrency } from 'utils/format';

export interface CatalogExplorerTableProps {
  activeCurrency: string;
  items: CatalogCostReportEntry[];
  periodsByItemKey: Map<string, { date: string; entry: CatalogCostReportEntry }[]>;
}

function billingModeLabel(mode: string, intl: ReturnType<typeof useIntl>): string {
  if (mode === 'monthly_presence') {
    return intl.formatMessage(messages.catalogBillingModeMonthly);
  }
  if (mode === 'hourly') {
    return intl.formatMessage(messages.catalogBillingModeHourly);
  }
  if (mode === 'mixed') {
    return intl.formatMessage(messages.catalogBillingModeMixed);
  }
  return mode || '—';
}

export const CatalogExplorerTable: React.FC<CatalogExplorerTableProps> = ({
  activeCurrency,
  items,
  periodsByItemKey,
}) => {
  const intl = useIntl();
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  const toggleRow = (rowKey: string) => {
    setExpandedKeys(prev => ({ ...prev, [rowKey]: !prev[rowKey] }));
  };

  return (
    <Table aria-label={intl.formatMessage(messages.catalogReportTableAria)} variant="compact">
      <Thead>
        <Tr>
          <Th screenReaderText="Expand" />
          <Th>{intl.formatMessage(messages.catalogItemColumn)}</Th>
          <Th>{intl.formatMessage(messages.catalogsTitle)}</Th>
          <Th>{intl.formatMessage(messages.catalogObjectType)}</Th>
          <Th>{intl.formatMessage(messages.catalogBillingMode)}</Th>
          <Th>{intl.formatMessage(messages.catalogSource)}</Th>
          <Th>{intl.formatMessage(messages.infrastructure)}</Th>
          <Th>{intl.formatMessage(messages.supplementary)}</Th>
          <Th>{intl.formatMessage(messages.totalCost)}</Th>
        </Tr>
      </Thead>
      {items.map((item, rowIndex) => {
        const rowKey = item.catalog_item_uuid || `${item.external_sku}:${item.name}`;
        const isExpanded = Boolean(expandedKeys[rowKey]);
        const periods = periodsByItemKey.get(rowKey) ?? [];
        return (
          <Tbody isExpanded={isExpanded} key={rowKey}>
            <Tr>
              <Td
                expand={{
                  expandId: `catalog-expand-${rowKey}`,
                  isExpanded,
                  onToggle: () => toggleRow(rowKey),
                  rowIndex,
                }}
              />
              <Td dataLabel={intl.formatMessage(messages.catalogItemColumn)}>
                <div>{item.name}</div>
                {item.external_sku ? <code style={{ fontSize: '0.8rem' }}>{item.external_sku}</code> : null}
              </Td>
              <Td dataLabel={intl.formatMessage(messages.catalogsTitle)}>{item.catalog_name || '—'}</Td>
              <Td dataLabel={intl.formatMessage(messages.catalogObjectType)}>
                {item.object_type ? (
                  <Label color="purple" isCompact>
                    {item.object_type}
                  </Label>
                ) : (
                  '—'
                )}
              </Td>
              <Td dataLabel={intl.formatMessage(messages.catalogBillingMode)}>
                {billingModeLabel(item.billing_mode, intl)}
              </Td>
              <Td dataLabel={intl.formatMessage(messages.catalogSource)}>
                <Flex gap={{ default: 'gapXs' }}>
                  {(item.sources ?? []).map(src => (
                    <FlexItem key={src}>
                      <Label color={src === 'events' ? 'blue' : 'teal'} isCompact>
                        {src === 'events'
                          ? intl.formatMessage(messages.catalogReportSourceEvents)
                          : intl.formatMessage(messages.catalogReportSourceOpenshift)}
                      </Label>
                    </FlexItem>
                  ))}
                </Flex>
              </Td>
              <Td dataLabel={intl.formatMessage(messages.infrastructure)}>
                {formatCurrency(
                  item.infrastructure?.total?.value ?? 0,
                  item.infrastructure?.total?.units || activeCurrency
                )}
              </Td>
              <Td dataLabel={intl.formatMessage(messages.supplementary)}>
                {formatCurrency(
                  item.supplementary?.total?.value ?? 0,
                  item.supplementary?.total?.units || activeCurrency
                )}
              </Td>
              <Td dataLabel={intl.formatMessage(messages.totalCost)}>
                <strong>
                  {formatCurrency(item.cost?.total?.value ?? 0, item.cost?.total?.units || activeCurrency)}
                </strong>
              </Td>
            </Tr>
            <Tr isExpanded={isExpanded}>
              <Td colSpan={9}>
                <ExpandableRowContent>
                  {periods.length === 0 ? (
                    <span>—</span>
                  ) : (
                    <Table
                      aria-label={intl.formatMessage(messages.catalogReportPeriodBreakdownAria, {
                        name: item.name,
                      })}
                      variant="compact"
                    >
                      <Thead>
                        <Tr>
                          <Th>{intl.formatMessage(messages.catalogReportPeriodColumn)}</Th>
                          <Th>{intl.formatMessage(messages.infrastructure)}</Th>
                          <Th>{intl.formatMessage(messages.supplementary)}</Th>
                          <Th>{intl.formatMessage(messages.totalCost)}</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {periods.map(({ date, entry }) => (
                          <Tr key={`${rowKey}-${date}`}>
                            <Td>{date}</Td>
                            <Td>
                              {formatCurrency(
                                entry.infrastructure?.total?.value ?? 0,
                                entry.infrastructure?.total?.units || activeCurrency
                              )}
                            </Td>
                            <Td>
                              {formatCurrency(
                                entry.supplementary?.total?.value ?? 0,
                                entry.supplementary?.total?.units || activeCurrency
                              )}
                            </Td>
                            <Td>
                              {formatCurrency(
                                entry.cost?.total?.value ?? 0,
                                entry.cost?.total?.units || activeCurrency
                              )}
                            </Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  )}
                </ExpandableRowContent>
              </Td>
            </Tr>
          </Tbody>
        );
      })}
    </Table>
  );
};
