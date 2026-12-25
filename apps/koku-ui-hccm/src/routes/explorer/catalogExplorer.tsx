import {
  Alert,
  Card,
  CardBody,
  CardTitle,
  EmptyState,
  EmptyStateBody,
  FormSelect,
  FormSelectOption,
  Grid,
  GridItem,
  Spinner,
  Title,
  TitleSizes,
  ToggleGroup,
  ToggleGroupItem,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from '@patternfly/react-core';
import type {
  CatalogCostReportEntry,
  CatalogCostReportResponse,
  CatalogData,
  CatalogObjectType,
  CatalogReportResolution,
  CatalogReportSourceFilter,
} from 'api/catalogs';
import { extractCatalogApiError, fetchCatalogCostReport, fetchCatalogs } from 'api/catalogs';
import messages from 'locales/messages';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { formatCurrency } from 'utils/format';

import { CatalogExplorerTable } from './catalogExplorerTable';

export interface CatalogExplorerProps {
  currency?: string;
  endDate?: string | Date;
  startDate?: string | Date;
}

const OBJECT_TYPE_FILTERS: CatalogObjectType[] = ['VM', 'pod', 'node', 'PVC', 'cluster'];

function toIsoDate(value?: string | Date): string | undefined {
  if (!value) {
    return undefined;
  }
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

const CatalogExplorer: React.FC<CatalogExplorerProps> = ({ currency = 'USD', endDate, startDate }) => {
  const intl = useIntl();
  const [report, setReport] = useState<CatalogCostReportResponse | null>(null);
  const [catalogs, setCatalogs] = useState<CatalogData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [resolution, setResolution] = useState<CatalogReportResolution>('daily');
  const [sourceFilter, setSourceFilter] = useState<CatalogReportSourceFilter>('all');
  const [catalogFilter, setCatalogFilter] = useState('');
  const [objectTypeFilter, setObjectTypeFilter] = useState('');

  const startStr = toIsoDate(startDate);
  const endStr = toIsoDate(endDate);

  useEffect(() => {
    let cancelled = false;
    fetchCatalogs('limit=200')
      .then(resp => {
        if (!cancelled) {
          setCatalogs(resp.data?.data ?? []);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetchCatalogCostReport({
        catalog: catalogFilter || undefined,
        endDate: endStr,
        objectType: objectTypeFilter || undefined,
        resolution,
        source: sourceFilter,
        startDate: startStr,
      });
      setReport(resp.data);
    } catch (err) {
      setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogReportLoadError)));
    } finally {
      setLoading(false);
    }
  }, [catalogFilter, endStr, intl, objectTypeFilter, resolution, sourceFilter, startStr]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const periodsByItemKey = useMemo(() => {
    const map = new Map<string, { date: string; entry: CatalogCostReportEntry }[]>();
    for (const period of report?.data ?? []) {
      for (const entry of period.values ?? []) {
        const key = entry.catalog_item_uuid || `${entry.external_sku}:${entry.name}`;
        const list = map.get(key) ?? [];
        list.push({ date: period.date, entry });
        map.set(key, list);
      }
    }
    return map;
  }, [report]);

  const activeCurrency = report?.meta?.currency || currency;
  const items = report?.items ?? [];
  const summaryCards = [
    {
      label: intl.formatMessage(messages.totalCost),
      value: formatCurrency(report?.meta?.total?.cost?.total?.value ?? 0, activeCurrency),
    },
    {
      label: intl.formatMessage(messages.infrastructure),
      value: formatCurrency(report?.meta?.total?.infrastructure?.total?.value ?? 0, activeCurrency),
    },
    {
      label: intl.formatMessage(messages.supplementary),
      value: formatCurrency(report?.meta?.total?.supplementary?.total?.value ?? 0, activeCurrency),
    },
    { label: intl.formatMessage(messages.catalogItemsCount), value: String(items.length) },
  ];

  return (
    <Grid hasGutter>
      {summaryCards.map(card => (
        <GridItem key={card.label} md={3} sm={6}>
          <Card isCompact>
            <CardTitle>{card.label}</CardTitle>
            <CardBody>
              <Title headingLevel="h2" size={TitleSizes['2xl']}>
                {card.value}
              </Title>
            </CardBody>
          </Card>
        </GridItem>
      ))}
      <GridItem sm={12}>
        <Card>
          <CardBody>
            {error && <Alert isInline style={{ marginBottom: '1rem' }} title={error} variant="danger" />}
            <Toolbar>
              <ToolbarContent>
                <ToolbarItem>
                  <FormSelect
                    aria-label={intl.formatMessage(messages.catalogReportSourceFilter)}
                    onChange={(_evt, val) => setSourceFilter(val as CatalogReportSourceFilter)}
                    value={sourceFilter}
                  >
                    <FormSelectOption label={intl.formatMessage(messages.catalogReportSourceAll)} value="all" />
                    <FormSelectOption label={intl.formatMessage(messages.catalogReportSourceEvents)} value="events" />
                    <FormSelectOption
                      label={intl.formatMessage(messages.catalogReportSourceOpenshift)}
                      value="openshift"
                    />
                  </FormSelect>
                </ToolbarItem>
                <ToolbarItem>
                  <FormSelect
                    aria-label={intl.formatMessage(messages.catalogsTitle)}
                    onChange={(_evt, val) => setCatalogFilter(val)}
                    value={catalogFilter}
                  >
                    <FormSelectOption label={intl.formatMessage(messages.catalogReportAllCatalogs)} value="" />
                    {catalogs.map(c => (
                      <FormSelectOption key={c.uuid} label={c.name} value={c.uuid} />
                    ))}
                  </FormSelect>
                </ToolbarItem>
                <ToolbarItem>
                  <FormSelect
                    aria-label={intl.formatMessage(messages.catalogObjectType)}
                    onChange={(_evt, val) => setObjectTypeFilter(val)}
                    value={objectTypeFilter}
                  >
                    <FormSelectOption label={intl.formatMessage(messages.catalogReportAllTypes)} value="" />
                    {OBJECT_TYPE_FILTERS.map(t => (
                      <FormSelectOption key={t} label={t} value={t} />
                    ))}
                  </FormSelect>
                </ToolbarItem>
                <ToolbarItem align={{ default: 'alignEnd' }}>
                  <ToggleGroup aria-label={intl.formatMessage(messages.catalogReportResolution)}>
                    <ToggleGroupItem
                      buttonId="catalog-resolution-daily"
                      isSelected={resolution === 'daily'}
                      onChange={() => setResolution('daily')}
                      text={intl.formatMessage(messages.catalogResolutionDaily)}
                    />
                    <ToggleGroupItem
                      buttonId="catalog-resolution-monthly"
                      isSelected={resolution === 'monthly'}
                      onChange={() => setResolution('monthly')}
                      text={intl.formatMessage(messages.catalogResolutionMonthly)}
                    />
                  </ToggleGroup>
                </ToolbarItem>
              </ToolbarContent>
            </Toolbar>

            {loading ? (
              <div style={{ padding: '2rem', textAlign: 'center' }}>
                <Spinner size="lg" />
              </div>
            ) : items.length === 0 ? (
              <EmptyState titleText={intl.formatMessage(messages.catalogReportEmptyTitle)}>
                <EmptyStateBody>{intl.formatMessage(messages.catalogReportEmptyDesc)}</EmptyStateBody>
              </EmptyState>
            ) : (
              <CatalogExplorerTable activeCurrency={activeCurrency} items={items} periodsByItemKey={periodsByItemKey} />
            )}
          </CardBody>
        </Card>
      </GridItem>
    </Grid>
  );
};

export { CatalogExplorer };
