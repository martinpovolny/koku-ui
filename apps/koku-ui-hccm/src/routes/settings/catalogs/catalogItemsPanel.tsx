import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  CardTitle,
  EmptyState,
  EmptyStateBody,
  Flex,
  FlexItem,
  Label,
  Spinner,
} from '@patternfly/react-core';
import { PencilAltIcon, PlusCircleIcon, TrashIcon } from '@patternfly/react-icons';
import { Table, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import type { CatalogDetailData, CatalogItemData } from 'api/catalogs';
import messages from 'locales/messages';
import React from 'react';
import { useIntl } from 'react-intl';

export interface CatalogItemsPanelProps {
  canWrite: boolean;
  loading: boolean;
  onAddItem: () => void;
  onDeleteItem: (item: CatalogItemData) => void;
  onEditItem: (item: CatalogItemData) => void;
  selectedCatalog: CatalogDetailData | null;
}

export const CatalogItemsPanel: React.FC<CatalogItemsPanelProps> = ({
  canWrite,
  loading,
  onAddItem,
  onDeleteItem,
  onEditItem,
  selectedCatalog,
}) => {
  const intl = useIntl();

  if (!loading && !selectedCatalog) {
    return null;
  }

  const isWritableManual = Boolean(selectedCatalog && canWrite && selectedCatalog.source !== 'osac');

  return (
    <Card style={{ marginTop: '1.25rem' }}>
      <CardHeader
        actions={
          isWritableManual
            ? {
                actions: (
                  <Button icon={<PlusCircleIcon />} onClick={onAddItem} size="sm" variant="primary">
                    {intl.formatMessage(messages.catalogItemCreateTitle)}
                  </Button>
                ),
              }
            : undefined
        }
      >
        <CardTitle>
          {selectedCatalog
            ? intl.formatMessage(messages.catalogItemsPanelTitle, { name: selectedCatalog.name })
            : intl.formatMessage(messages.catalogItemsTitle)}
        </CardTitle>
      </CardHeader>
      <CardBody>
        {loading ? (
          <Spinner size="md" />
        ) : selectedCatalog ? (
          <>
            {selectedCatalog.source === 'osac' && (
              <Alert
                isInline
                style={{ marginBottom: '1rem' }}
                title={intl.formatMessage(messages.catalogOsacReadOnlyNotice)}
                variant="info"
              />
            )}
            {selectedCatalog.items.length === 0 ? (
              <EmptyState titleText={intl.formatMessage(messages.catalogItemsEmptyTitle)}>
                <EmptyStateBody>{intl.formatMessage(messages.catalogItemsEmptyDesc)}</EmptyStateBody>
              </EmptyState>
            ) : (
              <Table aria-label={intl.formatMessage(messages.catalogItemsTitle)} variant="compact">
                <Thead>
                  <Tr>
                    <Th>{intl.formatMessage(messages.catalogName)}</Th>
                    <Th>{intl.formatMessage(messages.catalogExternalSku)}</Th>
                    <Th>{intl.formatMessage(messages.catalogObjectType)}</Th>
                    <Th>{intl.formatMessage(messages.catalogPublished)}</Th>
                    <Th>{intl.formatMessage(messages.catalogSource)}</Th>
                    {isWritableManual && <Th screenReaderText={intl.formatMessage(messages.actionsColumn)} />}
                  </Tr>
                </Thead>
                <Tbody>
                  {selectedCatalog.items.map(item => (
                    <Tr key={item.uuid}>
                      <Td dataLabel={intl.formatMessage(messages.catalogName)}>
                        <div>{item.name}</div>
                        {item.description ? (
                          <div
                            style={{
                              color: 'var(--pf-t--global--text--color--subtle)',
                              fontSize: '0.85rem',
                            }}
                          >
                            {item.description}
                          </div>
                        ) : null}
                      </Td>
                      <Td dataLabel={intl.formatMessage(messages.catalogExternalSku)}>
                        <code>{item.external_sku}</code>
                      </Td>
                      <Td dataLabel={intl.formatMessage(messages.catalogObjectType)}>
                        <Label color="purple" isCompact>
                          {item.object_type}
                        </Label>
                      </Td>
                      <Td dataLabel={intl.formatMessage(messages.catalogPublished)}>
                        <Label color={item.published ? 'green' : 'grey'} isCompact>
                          {intl.formatMessage(
                            item.published ? messages.catalogPublishedYes : messages.catalogPublishedNo
                          )}
                        </Label>
                      </Td>
                      <Td dataLabel={intl.formatMessage(messages.catalogSource)}>
                        {item.source === 'osac'
                          ? intl.formatMessage(messages.catalogSourceOsac)
                          : intl.formatMessage(messages.catalogSourceManual)}
                      </Td>
                      {isWritableManual && (
                        <Td isActionCell>
                          <Flex gap={{ default: 'gapSm' }} justifyContent={{ default: 'justifyContentFlexEnd' }}>
                            <FlexItem>
                              <Button
                                aria-label={intl.formatMessage(messages.edit)}
                                icon={<PencilAltIcon />}
                                onClick={() => onEditItem(item)}
                                size="sm"
                                variant="plain"
                              />
                            </FlexItem>
                            <FlexItem>
                              <Button
                                aria-label={intl.formatMessage(messages.delete)}
                                icon={<TrashIcon />}
                                onClick={() => onDeleteItem(item)}
                                size="sm"
                                variant="plain"
                              />
                            </FlexItem>
                          </Flex>
                        </Td>
                      )}
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </>
        ) : null}
      </CardBody>
    </Card>
  );
};
