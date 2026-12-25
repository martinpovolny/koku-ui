import {
  Alert,
  Button,
  Checkbox,
  Form,
  FormGroup,
  FormSelect,
  FormSelectOption,
  List,
  ListItem,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  Spinner,
  TextArea,
  TextInput,
} from '@patternfly/react-core';
import type {
  AffectedPriceList,
  CatalogData,
  CatalogItemData,
  CatalogItemPayload,
  CatalogObjectType,
  CatalogPayload,
} from 'api/catalogs';
import {
  createCatalog,
  createCatalogItem,
  deleteCatalog,
  deleteCatalogItem,
  extractCatalogApiError,
  fetchCatalogAffectedPriceLists,
  fetchCatalogItemAffectedPriceLists,
  updateCatalog,
  updateCatalogItem,
} from 'api/catalogs';
import messages from 'locales/messages';
import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';

const OBJECT_TYPE_OPTIONS: CatalogObjectType[] = ['VM', 'pod', 'node', 'PVC', 'cluster'];

interface CatalogFormModalProps {
  catalog?: CatalogData | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved: (catalog: CatalogData) => void;
}

export const CatalogFormModal: React.FC<CatalogFormModalProps> = ({ catalog, isOpen, onClose, onSaved }) => {
  const intl = useIntl();
  const isEdit = Boolean(catalog);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(catalog?.name ?? '');
      setDescription(catalog?.description ?? '');
      setEnabled(catalog?.enabled ?? true);
      setError(null);
    }
  }, [catalog, isOpen]);

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError(intl.formatMessage(messages.catalogNameRequired));
      return;
    }
    setSaving(true);
    setError(null);
    const payload: CatalogPayload = {
      description: description.trim(),
      enabled,
      name: trimmedName,
    };
    try {
      const resp = isEdit && catalog ? await updateCatalog(catalog.uuid, payload) : await createCatalog(payload);
      onSaved(resp.data);
      onClose();
    } catch (err) {
      setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogSaveError)));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal className="costManagement" isOpen={isOpen} onClose={onClose} variant={ModalVariant.medium}>
      <ModalHeader title={intl.formatMessage(isEdit ? messages.catalogEditTitle : messages.catalogCreateTitle)} />
      <ModalBody>
        {error && <Alert isInline style={{ marginBottom: '1rem' }} title={error} variant="danger" />}
        <Form>
          <FormGroup fieldId="catalog-name" isRequired label={intl.formatMessage(messages.catalogName)}>
            <TextInput id="catalog-name" isRequired onChange={(_evt, val) => setName(val)} value={name} />
          </FormGroup>
          <FormGroup fieldId="catalog-description" label={intl.formatMessage(messages.description)}>
            <TextArea id="catalog-description" onChange={(_evt, val) => setDescription(val)} value={description} />
          </FormGroup>
          <FormGroup fieldId="catalog-enabled">
            <Checkbox
              id="catalog-enabled"
              isChecked={enabled}
              label={intl.formatMessage(messages.catalogEnabledLabel)}
              onChange={(_evt, checked) => setEnabled(checked)}
            />
          </FormGroup>
        </Form>
      </ModalBody>
      <ModalFooter>
        <Button isDisabled={saving || !name.trim()} isLoading={saving} onClick={handleSubmit} variant="primary">
          {intl.formatMessage(isEdit ? messages.save : messages.create)}
        </Button>
        <Button isDisabled={saving} onClick={onClose} variant="link">
          {intl.formatMessage(messages.cancel)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

interface CatalogItemFormModalProps {
  catalogUuid: string;
  isOpen: boolean;
  item?: CatalogItemData | null;
  onClose: () => void;
  onSaved: (item: CatalogItemData) => void;
}

export const CatalogItemFormModal: React.FC<CatalogItemFormModalProps> = ({
  catalogUuid,
  isOpen,
  item,
  onClose,
  onSaved,
}) => {
  const intl = useIntl();
  const isEdit = Boolean(item);
  const [name, setName] = useState('');
  const [externalSku, setExternalSku] = useState('');
  const [objectType, setObjectType] = useState<CatalogObjectType>('VM');
  const [description, setDescription] = useState('');
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName(item?.name ?? '');
      setExternalSku(item?.external_sku ?? '');
      setObjectType(item?.object_type ?? 'VM');
      setDescription(item?.description ?? '');
      setPublished(item?.published ?? true);
      setError(null);
    }
  }, [isOpen, item]);

  const handleSubmit = async () => {
    const trimmedName = name.trim();
    const trimmedSku = externalSku.trim();
    if (!trimmedName || !trimmedSku) {
      setError(intl.formatMessage(messages.catalogItemFieldsRequired));
      return;
    }
    setSaving(true);
    setError(null);
    const payload: CatalogItemPayload = {
      description: description.trim(),
      external_sku: trimmedSku,
      name: trimmedName,
      object_type: objectType,
      published,
    };
    try {
      const resp =
        isEdit && item
          ? await updateCatalogItem(catalogUuid, item.uuid, payload)
          : await createCatalogItem(catalogUuid, payload);
      onSaved(resp.data);
      onClose();
    } catch (err) {
      setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogItemSaveError)));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal className="costManagement" isOpen={isOpen} onClose={onClose} variant={ModalVariant.medium}>
      <ModalHeader
        title={intl.formatMessage(isEdit ? messages.catalogItemEditTitle : messages.catalogItemCreateTitle)}
      />
      <ModalBody>
        {error && <Alert isInline style={{ marginBottom: '1rem' }} title={error} variant="danger" />}
        <Form>
          <FormGroup fieldId="catalog-item-name" isRequired label={intl.formatMessage(messages.catalogName)}>
            <TextInput id="catalog-item-name" isRequired onChange={(_evt, val) => setName(val)} value={name} />
          </FormGroup>
          <FormGroup fieldId="catalog-item-sku" isRequired label={intl.formatMessage(messages.catalogExternalSku)}>
            <TextInput
              id="catalog-item-sku"
              isRequired
              onChange={(_evt, val) => setExternalSku(val)}
              placeholder="e.g. vm-gpu-a100-large"
              value={externalSku}
            />
          </FormGroup>
          <FormGroup fieldId="catalog-item-type" isRequired label={intl.formatMessage(messages.catalogObjectType)}>
            <FormSelect
              aria-label={intl.formatMessage(messages.catalogObjectType)}
              id="catalog-item-type"
              onChange={(_evt, val) => setObjectType(val as CatalogObjectType)}
              value={objectType}
            >
              {OBJECT_TYPE_OPTIONS.map(opt => (
                <FormSelectOption key={opt} label={opt} value={opt} />
              ))}
            </FormSelect>
          </FormGroup>
          <FormGroup fieldId="catalog-item-description" label={intl.formatMessage(messages.description)}>
            <TextArea id="catalog-item-description" onChange={(_evt, val) => setDescription(val)} value={description} />
          </FormGroup>
          <FormGroup fieldId="catalog-item-published">
            <Checkbox
              id="catalog-item-published"
              isChecked={published}
              label={intl.formatMessage(messages.catalogPublished)}
              onChange={(_evt, checked) => setPublished(checked)}
            />
          </FormGroup>
        </Form>
      </ModalBody>
      <ModalFooter>
        <Button
          isDisabled={saving || !name.trim() || !externalSku.trim()}
          isLoading={saving}
          onClick={handleSubmit}
          variant="primary"
        >
          {intl.formatMessage(isEdit ? messages.save : messages.create)}
        </Button>
        <Button isDisabled={saving} onClick={onClose} variant="link">
          {intl.formatMessage(messages.cancel)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};

interface CatalogDeleteModalProps {
  catalog: CatalogData | null;
  isOpen: boolean;
  item?: CatalogItemData | null;
  onClose: () => void;
  onDeleted: () => void;
}

export const CatalogDeleteModal: React.FC<CatalogDeleteModalProps> = ({
  catalog,
  isOpen,
  item,
  onClose,
  onDeleted,
}) => {
  const intl = useIntl();
  const [affected, setAffected] = useState<AffectedPriceList[]>([]);
  const [loadingAffected, setLoadingAffected] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !catalog) {
      return;
    }
    let cancelled = false;
    setLoadingAffected(true);
    setError(null);
    const req = item
      ? fetchCatalogItemAffectedPriceLists(catalog.uuid, item.uuid)
      : fetchCatalogAffectedPriceLists(catalog.uuid);
    req
      .then(resp => {
        if (!cancelled) {
          setAffected(Array.isArray(resp.data) ? resp.data : []);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogDeleteError)));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingAffected(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [catalog, isOpen, item]);

  const handleConfirm = async () => {
    if (!catalog) {
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      if (item) {
        await deleteCatalogItem(catalog.uuid, item.uuid);
      } else {
        await deleteCatalog(catalog.uuid);
      }
      onDeleted();
      onClose();
    } catch (err) {
      setError(extractCatalogApiError(err, intl.formatMessage(messages.catalogDeleteError)));
    } finally {
      setDeleting(false);
    }
  };

  const targetName = item ? item.name : (catalog?.name ?? '');

  return (
    <Modal className="costManagement" isOpen={isOpen} onClose={onClose} variant={ModalVariant.medium}>
      <ModalHeader
        title={intl.formatMessage(item ? messages.catalogItemDeleteTitle : messages.catalogDeleteTitle)}
        titleIconVariant="warning"
      />
      <ModalBody>
        {error && <Alert isInline style={{ marginBottom: '1rem' }} title={error} variant="danger" />}
        <p style={{ marginBottom: '1rem' }}>
          {intl.formatMessage(item ? messages.catalogItemDeleteConfirm : messages.catalogDeleteConfirm, {
            name: targetName,
          })}
        </p>
        {loadingAffected ? (
          <Spinner size="md" />
        ) : affected.length > 0 ? (
          <Alert
            isInline
            title={intl.formatMessage(messages.catalogAffectedPriceListsWarning, { count: affected.length })}
            variant="warning"
          >
            <List>
              {affected.map(pl => (
                <ListItem key={pl.uuid}>{pl.name}</ListItem>
              ))}
            </List>
          </Alert>
        ) : null}
      </ModalBody>
      <ModalFooter>
        <Button isDisabled={deleting || loadingAffected} isLoading={deleting} onClick={handleConfirm} variant="danger">
          {intl.formatMessage(messages.delete)}
        </Button>
        <Button isDisabled={deleting} onClick={onClose} variant="link">
          {intl.formatMessage(messages.cancel)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};
