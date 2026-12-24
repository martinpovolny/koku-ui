import {
  Alert,
  Button,
  Card,
  CardBody,
  EmptyState,
  EmptyStateBody,
  Flex,
  FlexItem,
  FormSelect,
  FormSelectOption,
  Label,
  SearchInput,
  Spinner,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from '@patternfly/react-core';
import { PencilAltIcon, TrashIcon } from '@patternfly/react-icons';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import type { CatalogCostType, CatalogMeasurement, PriceListCatalogItemRow } from 'api/catalogs';
import { extractCatalogApiError, fetchPriceListCatalogItems } from 'api/catalogs';
import type { PriceListCatalogItemRate, PriceListData } from 'api/priceList';
import { PriceListType, updatePriceList } from 'api/priceList';
import messages from 'locales/messages';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { formatCurrencyRate } from 'utils/format';

import { CatalogRateEditModal } from './catalogRateEditModal';

interface CatalogRateTableRowProps {
  canEditRates: boolean;
  currency: string;
  onEditRow: (row: PriceListCatalogItemRow) => void;
  onRemoveRow: (row: PriceListCatalogItemRow) => void;
  row: PriceListCatalogItemRow;
  saving: boolean;
}

const CatalogRateTableRow: React.FC<CatalogRateTableRowProps> = ({
  canEditRates,
  currency,
  onEditRow,
  onRemoveRow,
  row,
  saving,
}) => {
  const intl = useIntl();
  return (
    <Tr>
      <Td dataLabel={intl.formatMessage(messages.catalogsTitle)}>{row.catalog_name}</Td>
      <Td dataLabel={intl.formatMessage(messages.catalogName)}>{row.item_name}</Td>
      <Td dataLabel={intl.formatMessage(messages.catalogExternalSku)}>
        <code>{row.external_sku}</code>
      </Td>
      <Td dataLabel={intl.formatMessage(messages.catalogObjectType)}>
        <Label color="purple" isCompact>
          {row.object_type}
        </Label>
      </Td>
      <Td dataLabel={intl.formatMessage(messages.status)}>
        <Label color={row.rated ? 'green' : 'orange'} isCompact>
          {intl.formatMessage(row.rated ? messages.catalogSkuRated : messages.catalogSkuUnrated)}
        </Label>
      </Td>
      <Td dataLabel={intl.formatMessage(messages.rate)}>
        {row.rated && row.rate !== null
          ? `${formatCurrencyRate(Number(row.rate), currency)} / ${row.measurement}`
          : '—'}
      </Td>
      <Td dataLabel={intl.formatMessage(messages.catalogCostType)}>{row.cost_type || '—'}</Td>
      {canEditRates && (
        <Td isActionCell>
          <Flex gap={{ default: 'gapSm' }} justifyContent={{ default: 'justifyContentFlexEnd' }}>
            <FlexItem>
              <Button
                icon={row.rated ? <PencilAltIcon /> : undefined}
                isDisabled={saving}
                onClick={() => onEditRow(row)}
                size="sm"
                variant={row.rated ? 'secondary' : 'primary'}
              >
                {intl.formatMessage(row.rated ? messages.catalogSkuEditRate : messages.catalogSkuSetRate)}
              </Button>
            </FlexItem>
            {row.rated && (
              <FlexItem>
                <Button
                  aria-label={intl.formatMessage(messages.catalogSkuRemoveRate)}
                  icon={<TrashIcon />}
                  isDisabled={saving}
                  onClick={() => onRemoveRow(row)}
                  size="sm"
                  variant="plain"
                />
              </FlexItem>
            )}
          </Flex>
        </Td>
      )}
    </Tr>
  );
};

export interface CatalogRatesProps {
  canWrite?: boolean;
  onEdit?: () => void;
  priceList?: PriceListData;
}

function buildRateMap(sourceRows: PriceListCatalogItemRow[]): Map<string, PriceListCatalogItemRate> {
  const map = new Map<string, PriceListCatalogItemRate>();
  for (const r of sourceRows) {
    if (r.rated && r.rate !== null && r.measurement) {
      map.set(r.catalog_item_uuid, {
        catalog_item_uuid: r.catalog_item_uuid,
        cost_type: r.cost_type || 'Infrastructure',
        measurement: r.measurement,
        rate: r.rate,
      });
    }
  }
  return map;
}

const CatalogRates: React.FC<CatalogRatesProps> = ({ canWrite = false, onEdit, priceList }) => {
  const intl = useIntl();
  const [rows, setRows] = useState<PriceListCatalogItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'rated' | 'unrated'>('all');
  const [editingRow, setEditingRow] = useState<PriceListCatalogItemRow | null>(null);

  const isDisabledPriceList = priceList?.enabled === false;
  const canEditRates = Boolean(canWrite && priceList?.uuid && !isDisabledPriceList);
  const currency = priceList?.currency || 'USD';

  const loadRows = useCallback(async () => {
    if (!priceList?.uuid) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const resp = await fetchPriceListCatalogItems(priceList.uuid);
      setRows(resp.data?.data ?? []);
    } catch (err) {
      setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogLoadError)));
    } finally {
      setLoading(false);
    }
  }, [intl, priceList?.uuid]);

  useEffect(() => {
    loadRows();
  }, [loadRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(row => {
      if (statusFilter === 'rated' && !row.rated) {
        return false;
      }
      if (statusFilter === 'unrated' && row.rated) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        row.item_name.toLowerCase().includes(q) ||
        row.external_sku.toLowerCase().includes(q) ||
        row.catalog_name.toLowerCase().includes(q) ||
        row.object_type.toLowerCase().includes(q)
      );
    });
  }, [rows, search, statusFilter]);

  const persistRates = async (updatedRates: PriceListCatalogItemRate[], onError: (msg: string) => void) => {
    if (!priceList?.uuid) {
      return false;
    }
    setSaving(true);
    try {
      await updatePriceList(PriceListType.priceListUpdate, priceList.uuid, {
        catalog_item_rates: updatedRates,
        currency: priceList.currency ?? 'USD',
        description: priceList.description ?? '',
        effective_end_date: priceList.effective_end_date ?? null,
        effective_start_date: priceList.effective_start_date,
        enabled: priceList.enabled ?? true,
        name: priceList.name,
        rates: priceList.rates ?? [],
      });
      await loadRows();
      onEdit?.();
      return true;
    } catch (err) {
      onError(extractCatalogApiError(err, intl.formatMessage(messages.catalogSkuRateSaveError)));
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRate = async (rate: string, measurement: CatalogMeasurement, costType: CatalogCostType) => {
    if (!editingRow) {
      return;
    }
    const rateMap = buildRateMap(rows);
    rateMap.set(editingRow.catalog_item_uuid, {
      catalog_item_uuid: editingRow.catalog_item_uuid,
      cost_type: costType,
      measurement,
      rate,
    });
    setModalError(null);
    if (await persistRates(Array.from(rateMap.values()), setModalError)) {
      setEditingRow(null);
    }
  };

  const handleRemoveRate = async (row: PriceListCatalogItemRow) => {
    const rateMap = buildRateMap(rows);
    rateMap.delete(row.catalog_item_uuid);
    setError(null);
    await persistRates(Array.from(rateMap.values()), setError);
  };

  const ratedCount = rows.filter(r => r.rated).length;

  return (
    <Card>
      <CardBody>
        <p style={{ marginBottom: '1rem' }}>{intl.formatMessage(messages.catalogSkuRatesDesc)}</p>
        {isDisabledPriceList && (
          <Alert
            isInline
            style={{ marginBottom: '1rem' }}
            title={intl.formatMessage(messages.catalogSkuRatesDisabledNotice)}
            variant="info"
          />
        )}
        {error && <Alert isInline style={{ marginBottom: '1rem' }} title={error} variant="danger" />}
        <Toolbar>
          <ToolbarContent>
            <ToolbarItem>
              <SearchInput
                aria-label={intl.formatMessage(messages.catalogSkuSearchPlaceholder)}
                onChange={(_evt, val) => setSearch(val)}
                onClear={() => setSearch('')}
                placeholder={intl.formatMessage(messages.catalogSkuSearchPlaceholder)}
                value={search}
              />
            </ToolbarItem>
            <ToolbarItem>
              <FormSelect
                aria-label={intl.formatMessage(messages.status)}
                onChange={(_evt, val) => setStatusFilter(val as 'all' | 'rated' | 'unrated')}
                value={statusFilter}
              >
                <FormSelectOption
                  label={intl.formatMessage(messages.catalogSkuFilterAll, { count: rows.length })}
                  value="all"
                />
                <FormSelectOption
                  label={intl.formatMessage(messages.catalogSkuFilterRated, { count: ratedCount })}
                  value="rated"
                />
                <FormSelectOption
                  label={intl.formatMessage(messages.catalogSkuFilterUnrated, { count: rows.length - ratedCount })}
                  value="unrated"
                />
              </FormSelect>
            </ToolbarItem>
          </ToolbarContent>
        </Toolbar>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <Spinner size="lg" />
          </div>
        ) : filteredRows.length === 0 ? (
          <EmptyState titleText={intl.formatMessage(messages.catalogSkuEmptyTitle)}>
            <EmptyStateBody>{intl.formatMessage(messages.catalogSkuEmptyDesc)}</EmptyStateBody>
          </EmptyState>
        ) : (
          <Table aria-label={intl.formatMessage(messages.catalogSkuRatesTitle)} variant="compact">
            <Thead>
              <Tr>
                <Th>{intl.formatMessage(messages.catalogsTitle)}</Th>
                <Th>{intl.formatMessage(messages.catalogName)}</Th>
                <Th>{intl.formatMessage(messages.catalogExternalSku)}</Th>
                <Th>{intl.formatMessage(messages.catalogObjectType)}</Th>
                <Th>{intl.formatMessage(messages.status)}</Th>
                <Th>{intl.formatMessage(messages.rate)}</Th>
                <Th>{intl.formatMessage(messages.catalogCostType)}</Th>
                {canEditRates && <Th screenReaderText={intl.formatMessage(messages.actionsColumn)} />}
              </Tr>
            </Thead>
            <Tbody>
              {filteredRows.map(row => (
                <CatalogRateTableRow
                  canEditRates={canEditRates}
                  currency={currency}
                  key={row.catalog_item_uuid}
                  onEditRow={target => {
                    setModalError(null);
                    setEditingRow(target);
                  }}
                  onRemoveRow={handleRemoveRate}
                  row={row}
                  saving={saving}
                />
              ))}
            </Tbody>
          </Table>
        )}

        <CatalogRateEditModal
          currency={currency}
          error={modalError}
          onClose={() => setEditingRow(null)}
          onSave={handleSaveRate}
          row={editingRow}
          saving={saving}
        />
      </CardBody>
    </Card>
  );
};

export { CatalogRates };
