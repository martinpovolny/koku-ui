import {
  Alert,
  Button,
  Card,
  CardBody,
  EmptyState,
  EmptyStateBody,
  EmptyStateFooter,
  Flex,
  FlexItem,
  Label,
  SearchInput,
  Spinner,
  Switch,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from '@patternfly/react-core';
import { LockIcon, PencilAltIcon, PlusCircleIcon, TrashIcon } from '@patternfly/react-icons';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import type { CatalogData, CatalogDetailData, CatalogItemData } from 'api/catalogs';
import { extractCatalogApiError, fetchCatalogDetail, fetchCatalogs, updateCatalog } from 'api/catalogs';
import messages from 'locales/messages';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';

import { CatalogItemsPanel } from './catalogItemsPanel';
import { CatalogDeleteModal, CatalogFormModal, CatalogItemFormModal } from './catalogModals';

interface CatalogTableRowProps {
  canWrite: boolean;
  catalog: CatalogData;
  isSelected: boolean;
  onDelete: (catalog: CatalogData) => void;
  onEdit: (catalog: CatalogData) => void;
  onSelect: (uuid: string) => void;
  onToggleEnabled: (catalog: CatalogData, checked: boolean) => void;
}

const CatalogTableRow: React.FC<CatalogTableRowProps> = ({
  canWrite,
  catalog,
  isSelected,
  onDelete,
  onEdit,
  onSelect,
  onToggleEnabled,
}) => {
  const intl = useIntl();
  const isOsac = catalog.source === 'osac';
  return (
    <Tr isRowSelected={isSelected}>
      <Td dataLabel={intl.formatMessage(messages.catalogName)}>
        <Button isInline onClick={() => onSelect(catalog.uuid)} variant="link">
          {catalog.name}
        </Button>
        {catalog.description ? (
          <div style={{ color: 'var(--pf-t--global--text--color--subtle)', fontSize: '0.85rem' }}>
            {catalog.description}
          </div>
        ) : null}
      </Td>
      <Td dataLabel={intl.formatMessage(messages.catalogSource)}>
        <Label color={isOsac ? 'blue' : 'grey'} icon={isOsac ? <LockIcon /> : undefined} isCompact>
          {intl.formatMessage(isOsac ? messages.catalogSourceOsac : messages.catalogSourceManual)}
        </Label>
      </Td>
      <Td dataLabel={intl.formatMessage(messages.catalogItemsCount)}>{catalog.item_count ?? 0}</Td>
      <Td dataLabel={intl.formatMessage(messages.version)}>v{catalog.version}</Td>
      <Td dataLabel={intl.formatMessage(messages.status)}>
        <Switch
          aria-label={intl.formatMessage(messages.catalogToggleEnabledAria, { name: catalog.name })}
          id={`catalog-enabled-${catalog.uuid}`}
          isChecked={catalog.enabled}
          isDisabled={!canWrite}
          label={intl.formatMessage(catalog.enabled ? messages.catalogEnabled : messages.catalogDisabled)}
          onChange={(_evt, checked) => onToggleEnabled(catalog, checked)}
        />
      </Td>
      <Td isActionCell>
        <Flex gap={{ default: 'gapSm' }} justifyContent={{ default: 'justifyContentFlexEnd' }}>
          <FlexItem>
            <Button onClick={() => onSelect(catalog.uuid)} size="sm" variant="secondary">
              {intl.formatMessage(messages.catalogViewItems)}
            </Button>
          </FlexItem>
          {canWrite && !isOsac && (
            <>
              <FlexItem>
                <Button
                  aria-label={intl.formatMessage(messages.edit)}
                  icon={<PencilAltIcon />}
                  onClick={() => onEdit(catalog)}
                  size="sm"
                  variant="plain"
                />
              </FlexItem>
              <FlexItem>
                <Button
                  aria-label={intl.formatMessage(messages.delete)}
                  icon={<TrashIcon />}
                  onClick={() => onDelete(catalog)}
                  size="sm"
                  variant="plain"
                />
              </FlexItem>
            </>
          )}
        </Flex>
      </Td>
    </Tr>
  );
};

export interface CatalogsProps {
  canWrite?: boolean;
}

const Catalogs: React.FC<CatalogsProps> = ({ canWrite = false }) => {
  const intl = useIntl();
  const [catalogs, setCatalogs] = useState<CatalogData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [selectedCatalog, setSelectedCatalog] = useState<CatalogDetailData | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [catalogModalOpen, setCatalogModalOpen] = useState(false);
  const [editingCatalog, setEditingCatalog] = useState<CatalogData | null>(null);
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItemData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    catalog: CatalogData;
    item?: CatalogItemData | null;
  } | null>(null);

  const loadCatalogDetail = useCallback(
    async (uuid: string) => {
      setLoadingDetail(true);
      try {
        const resp = await fetchCatalogDetail(uuid);
        setSelectedCatalog(resp.data);
      } catch (err) {
        setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogLoadError)));
      } finally {
        setLoadingDetail(false);
      }
    },
    [intl]
  );

  const loadCatalogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetchCatalogs('limit=200');
      const rows = resp.data?.data ?? [];
      setCatalogs(rows);
      setSelectedCatalog(prev => (prev && rows.some(c => c.uuid === prev.uuid) ? prev : null));
    } catch (err) {
      setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogLoadError)));
    } finally {
      setLoading(false);
    }
  }, [intl]);

  useEffect(() => {
    loadCatalogs();
  }, [loadCatalogs]);

  const filteredCatalogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) {
      return catalogs;
    }
    return catalogs.filter(c => c.name.toLowerCase().includes(q) || (c.description ?? '').toLowerCase().includes(q));
  }, [catalogs, search]);

  const handleToggleEnabled = async (catalog: CatalogData, checked: boolean) => {
    setError(null);
    try {
      const resp = await updateCatalog(catalog.uuid, { enabled: checked });
      setCatalogs(prev => prev.map(c => (c.uuid === catalog.uuid ? { ...c, enabled: resp.data.enabled } : c)));
      if (selectedCatalog?.uuid === catalog.uuid) {
        setSelectedCatalog(resp.data);
      }
    } catch (err) {
      setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogSaveError)));
    }
  };

  const openCreateCatalog = () => {
    setEditingCatalog(null);
    setCatalogModalOpen(true);
  };

  return (
    <>
      <Card>
        <CardBody>
          <p style={{ marginBottom: '1rem' }}>{intl.formatMessage(messages.catalogsDesc)}</p>
          {error && <Alert isInline style={{ marginBottom: '1rem' }} title={error} variant="danger" />}
          <Toolbar>
            <ToolbarContent>
              <ToolbarItem>
                <SearchInput
                  aria-label={intl.formatMessage(messages.catalogSearchPlaceholder)}
                  onChange={(_evt, val) => setSearch(val)}
                  onClear={() => setSearch('')}
                  placeholder={intl.formatMessage(messages.catalogSearchPlaceholder)}
                  value={search}
                />
              </ToolbarItem>
              {canWrite && (
                <ToolbarItem>
                  <Button icon={<PlusCircleIcon />} onClick={openCreateCatalog} variant="primary">
                    {intl.formatMessage(messages.catalogCreateTitle)}
                  </Button>
                </ToolbarItem>
              )}
            </ToolbarContent>
          </Toolbar>

          {loading ? (
            <div style={{ padding: '2rem', textAlign: 'center' }}>
              <Spinner size="lg" />
            </div>
          ) : filteredCatalogs.length === 0 ? (
            <EmptyState titleText={intl.formatMessage(messages.catalogEmptyTitle)}>
              <EmptyStateBody>{intl.formatMessage(messages.catalogEmptyDesc)}</EmptyStateBody>
              {canWrite && (
                <EmptyStateFooter>
                  <Button onClick={openCreateCatalog} variant="primary">
                    {intl.formatMessage(messages.catalogCreateTitle)}
                  </Button>
                </EmptyStateFooter>
              )}
            </EmptyState>
          ) : (
            <Table aria-label={intl.formatMessage(messages.catalogsTitle)} variant="compact">
              <Thead>
                <Tr>
                  <Th>{intl.formatMessage(messages.catalogName)}</Th>
                  <Th>{intl.formatMessage(messages.catalogSource)}</Th>
                  <Th>{intl.formatMessage(messages.catalogItemsCount)}</Th>
                  <Th>{intl.formatMessage(messages.version)}</Th>
                  <Th>{intl.formatMessage(messages.status)}</Th>
                  <Th screenReaderText={intl.formatMessage(messages.actionsColumn)} />
                </Tr>
              </Thead>
              <Tbody>
                {filteredCatalogs.map(catalog => (
                  <CatalogTableRow
                    canWrite={canWrite}
                    catalog={catalog}
                    isSelected={selectedCatalog?.uuid === catalog.uuid}
                    key={catalog.uuid}
                    onDelete={target => setDeleteTarget({ catalog: target, item: null })}
                    onEdit={target => {
                      setEditingCatalog(target);
                      setCatalogModalOpen(true);
                    }}
                    onSelect={loadCatalogDetail}
                    onToggleEnabled={handleToggleEnabled}
                  />
                ))}
              </Tbody>
            </Table>
          )}
        </CardBody>
      </Card>

      <CatalogItemsPanel
        canWrite={canWrite}
        loading={loadingDetail}
        onAddItem={() => {
          setEditingItem(null);
          setItemModalOpen(true);
        }}
        onDeleteItem={item => selectedCatalog && setDeleteTarget({ catalog: selectedCatalog, item })}
        onEditItem={item => {
          setEditingItem(item);
          setItemModalOpen(true);
        }}
        selectedCatalog={selectedCatalog}
      />

      <CatalogFormModal
        catalog={editingCatalog}
        isOpen={catalogModalOpen}
        onClose={() => setCatalogModalOpen(false)}
        onSaved={async saved => {
          await loadCatalogs();
          await loadCatalogDetail(saved.uuid);
        }}
      />

      {selectedCatalog && (
        <CatalogItemFormModal
          catalogUuid={selectedCatalog.uuid}
          isOpen={itemModalOpen}
          item={editingItem}
          onClose={() => setItemModalOpen(false)}
          onSaved={async () => {
            await loadCatalogs();
            await loadCatalogDetail(selectedCatalog.uuid);
          }}
        />
      )}

      <CatalogDeleteModal
        catalog={deleteTarget?.catalog ?? null}
        isOpen={Boolean(deleteTarget)}
        item={deleteTarget?.item ?? null}
        onClose={() => setDeleteTarget(null)}
        onDeleted={async () => {
          const deletedCatUuid = deleteTarget && !deleteTarget.item ? deleteTarget.catalog.uuid : null;
          await loadCatalogs();
          if (deletedCatUuid && selectedCatalog?.uuid === deletedCatUuid) {
            setSelectedCatalog(null);
          } else if (selectedCatalog) {
            await loadCatalogDetail(selectedCatalog.uuid);
          }
        }}
      />
    </>
  );
};

export { Catalogs };
