import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as catalogApi from 'api/catalogs';
import * as priceListApi from 'api/priceList';
import React from 'react';
import { IntlProvider } from 'react-intl';

import { CatalogRates } from './catalogRates';

jest.mock('api/catalogs', () => ({
  ...jest.requireActual('api/catalogs'),
  fetchPriceListCatalogItems: jest.fn(),
}));

jest.mock('api/priceList', () => ({
  PriceListType: {
    priceListUpdate: 'priceListUpdate',
  },
  updatePriceList: jest.fn(),
}));

const samplePriceList: priceListApi.PriceListData = {
  currency: 'USD',
  description: 'Q4 list',
  effective_end_date: '2026-12-31',
  effective_start_date: '2026-10-01',
  enabled: true,
  name: 'Q4 Price List',
  rates: [],
  uuid: 'pl-100',
};

const sampleRows: catalogApi.PriceListCatalogItemRow[] = [
  {
    catalog_item_uuid: 'ci-vm-1',
    catalog_name: 'OSAC Catalog',
    catalog_source: 'osac',
    catalog_uuid: 'cat-1',
    cost_type: 'Infrastructure',
    external_sku: 'vm-large',
    item_name: 'VM Large',
    measurement: 'hour',
    object_type: 'VM',
    rate: '0.5',
    rate_uuid: 'rate-1',
    rated: true,
  },
  {
    catalog_item_uuid: 'ci-node-1',
    catalog_name: 'OSAC Catalog',
    catalog_source: 'osac',
    catalog_uuid: 'cat-1',
    cost_type: null,
    external_sku: 'bm-h100',
    item_name: 'Bare Metal H100',
    measurement: null,
    object_type: 'node',
    rate: null,
    rate_uuid: null,
    rated: false,
  },
];

describe('CatalogRates (unmocked mount)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (catalogApi.fetchPriceListCatalogItems as jest.Mock).mockResolvedValue({
      data: { data: sampleRows, meta: { count: 2 } },
    });
    (priceListApi.updatePriceList as jest.Mock).mockResolvedValue({ data: samplePriceList });
  });

  test('displays Rated and Unrated items, enforces month-only for node SKUs, and saves via PUT', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onEdit = jest.fn();
    render(
      <IntlProvider locale="en">
        <CatalogRates canWrite onEdit={onEdit} priceList={samplePriceList} />
      </IntlProvider>
    );

    expect(await screen.findByText('VM Large')).toBeInTheDocument();
    expect(screen.getByText('Bare Metal H100')).toBeInTheDocument();
    expect(screen.getByText('Rated')).toBeInTheDocument();
    expect(screen.getByText('Unrated')).toBeInTheDocument();

    // Open Set rate modal for unrated Bare Metal (node) SKU
    await user.click(screen.getByRole('button', { name: 'Set rate' }));
    expect(await screen.findByText(/Node and PVC SKUs use monthly presence billing/i)).toBeInTheDocument();

    const measurementSelect = screen.getByLabelText('Measurement') as HTMLSelectElement;
    expect(measurementSelect).toBeDisabled();
    expect(measurementSelect.value).toBe('month');

    const rateInput = screen.getByPlaceholderText('0.25');
    await user.type(rateInput, '620');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(priceListApi.updatePriceList).toHaveBeenCalledWith(
        'priceListUpdate',
        'pl-100',
        expect.objectContaining({
          catalog_item_rates: expect.arrayContaining([
            {
              catalog_item_uuid: 'ci-vm-1',
              cost_type: 'Infrastructure',
              measurement: 'hour',
              rate: '0.5',
            },
            {
              catalog_item_uuid: 'ci-node-1',
              cost_type: 'Infrastructure',
              measurement: 'month',
              rate: '620',
            },
          ]),
        })
      )
    );
    expect(onEdit).toHaveBeenCalled();
  });
});
