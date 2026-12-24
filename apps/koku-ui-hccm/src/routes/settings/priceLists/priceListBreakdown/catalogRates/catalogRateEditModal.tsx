import {
  Alert,
  Button,
  Form,
  FormGroup,
  FormHelperText,
  FormSelect,
  FormSelectOption,
  HelperText,
  HelperTextItem,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalVariant,
  TextInput,
} from '@patternfly/react-core';
import type { CatalogCostType, CatalogMeasurement, PriceListCatalogItemRow } from 'api/catalogs';
import messages from 'locales/messages';
import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';

export const MONTHLY_ONLY_OBJECT_TYPES = new Set(['node', 'PVC']);

export interface CatalogRateEditModalProps {
  currency: string;
  error: string | null;
  onClose: () => void;
  onSave: (rate: string, measurement: CatalogMeasurement, costType: CatalogCostType) => void;
  row: PriceListCatalogItemRow | null;
  saving: boolean;
}

export const CatalogRateEditModal: React.FC<CatalogRateEditModalProps> = ({
  currency,
  error,
  onClose,
  onSave,
  row,
  saving,
}) => {
  const intl = useIntl();
  const [rateInput, setRateInput] = useState('');
  const [measurementInput, setMeasurementInput] = useState<CatalogMeasurement>('hour');
  const [costTypeInput, setCostTypeInput] = useState<CatalogCostType>('Infrastructure');
  const [localError, setLocalError] = useState<string | null>(null);

  const mustBeMonthly = row ? MONTHLY_ONLY_OBJECT_TYPES.has(row.object_type) : false;

  useEffect(() => {
    if (row) {
      setRateInput(row.rate ?? '');
      setMeasurementInput(MONTHLY_ONLY_OBJECT_TYPES.has(row.object_type) ? 'month' : (row.measurement ?? 'hour'));
      setCostTypeInput(row.cost_type ?? 'Infrastructure');
      setLocalError(null);
    }
  }, [row]);

  const handleSave = () => {
    const parsed = Number(rateInput);
    if (!rateInput.trim() || Number.isNaN(parsed) || parsed < 0) {
      setLocalError(intl.formatMessage(messages.catalogSkuRateInvalid));
      return;
    }
    setLocalError(null);
    onSave(rateInput.trim(), mustBeMonthly ? 'month' : measurementInput, costTypeInput);
  };

  const displayError = localError || error;

  return (
    <Modal className="costManagement" isOpen={Boolean(row)} onClose={onClose} variant={ModalVariant.small}>
      <ModalHeader title={row ? intl.formatMessage(messages.catalogSkuRateModalTitle, { name: row.item_name }) : ''} />
      <ModalBody>
        {displayError && <Alert isInline style={{ marginBottom: '1rem' }} title={displayError} variant="danger" />}
        <Form>
          <FormGroup
            fieldId="sku-rate-value"
            isRequired
            label={intl.formatMessage(messages.catalogSkuRateValueLabel, { currency })}
          >
            <TextInput
              id="sku-rate-value"
              isRequired
              onChange={(_evt, val) => setRateInput(val)}
              placeholder="0.25"
              type="number"
              value={rateInput}
            />
          </FormGroup>
          <FormGroup
            fieldId="sku-rate-measurement"
            isRequired
            label={intl.formatMessage(messages.catalogSkuMeasurement)}
          >
            <FormSelect
              aria-label={intl.formatMessage(messages.catalogSkuMeasurement)}
              id="sku-rate-measurement"
              isDisabled={mustBeMonthly}
              onChange={(_evt, val) => setMeasurementInput(val as CatalogMeasurement)}
              value={mustBeMonthly ? 'month' : measurementInput}
            >
              {!mustBeMonthly && (
                <FormSelectOption label={intl.formatMessage(messages.catalogMeasurementHour)} value="hour" />
              )}
              <FormSelectOption label={intl.formatMessage(messages.catalogMeasurementMonth)} value="month" />
            </FormSelect>
            {mustBeMonthly && (
              <FormHelperText>
                <HelperText>
                  <HelperTextItem>{intl.formatMessage(messages.catalogSkuMonthlyOnlyHelp)}</HelperTextItem>
                </HelperText>
              </FormHelperText>
            )}
          </FormGroup>
          <FormGroup fieldId="sku-rate-cost-type" isRequired label={intl.formatMessage(messages.catalogCostType)}>
            <FormSelect
              aria-label={intl.formatMessage(messages.catalogCostType)}
              id="sku-rate-cost-type"
              onChange={(_evt, val) => setCostTypeInput(val as CatalogCostType)}
              value={costTypeInput}
            >
              <FormSelectOption label="Infrastructure" value="Infrastructure" />
              <FormSelectOption label="Supplementary" value="Supplementary" />
            </FormSelect>
          </FormGroup>
        </Form>
      </ModalBody>
      <ModalFooter>
        <Button isDisabled={saving} isLoading={saving} onClick={handleSave} variant="primary">
          {intl.formatMessage(messages.save)}
        </Button>
        <Button isDisabled={saving} onClick={onClose} variant="link">
          {intl.formatMessage(messages.cancel)}
        </Button>
      </ModalFooter>
    </Modal>
  );
};
