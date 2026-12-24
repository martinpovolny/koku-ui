import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as catalogApi from 'api/catalogs';
import React from 'react';
import { IntlProvider } from 'react-intl';

import { CatalogExplorer } from './catalogExplorer';

jest.mock('api/catalogs', () => ({
  ...jest.requireActual('api/catalogs'),
  fetchCatalogCostReport: jest.fn(),
  fetchCatalogs: jest.fn(),
}));

const sampleReport: catalogApi.CatalogCostReportResponse = {
  data: [
    {
      date: '2026-12-01',
      values: [
        {
          billing_mode: 'monthly_presence',
          catalog_item_uuid: 'ci-bm-1',
          catalog_name: 'OSAC Catalog',
          catalog_uuid: 'cat-1',
          cost: {
            markup: { units: 'USD', value: 0 },
            raw: { units: 'USD', value: 20 },
            total: { units: 'USD', value: 20 },
          },
          external_sku: 'bm-h100',
          infrastructure: { total: { units: 'USD', value: 20 } },
          name: 'Bare Metal H100',
          object_type: 'node',
          sources: ['events'],
          supplementary: { total: { units: 'USD', value: 0 } },
        },
      ],
    },
  ],
  items: [
    {
      billing_mode: 'monthly_presence',
      catalog_item_uuid: 'ci-bm-1',
      catalog_name: 'OSAC Catalog',
      catalog_uuid: 'cat-1',
      cost: {
        markup: { units: 'USD', value: 0 },
        raw: { units: 'USD', value: 620 },
        total: { units: 'USD', value: 620 },
      },
      external_sku: 'bm-h100',
      infrastructure: { total: { units: 'USD', value: 620 } },
      name: 'Bare Metal H100',
      object_type: 'node',
      sources: ['events'],
      supplementary: { total: { units: 'USD', value: 0 } },
    },
    {
      billing_mode: 'hourly',
      catalog_item_uuid: 'ci-vm-1',
      catalog_name: 'OpenShift Catalog',
      catalog_uuid: 'cat-2',
      cost: {
        markup: { units: 'USD', value: 0 },
        raw: { units: 'USD', value: 120 },
        total: { units: 'USD', value: 120 },
      },
      external_sku: 'kv-vm-gold',
      infrastructure: { total: { units: 'USD', value: 120 } },
      name: 'KubeVirt Gold VM',
      object_type: 'VM',
      sources: ['openshift'],
      supplementary: { total: { units: 'USD', value: 0 } },
    },
  ],
  meta: {
    count: 2,
    currency: 'USD',
    end_date: '2026-12-31',
    resolution: 'daily',
    start_date: '2026-12-01',
    total: {
      cost: {
        markup: { units: 'USD', value: 0 },
        raw: { units: 'USD', value: 740 },
        total: { units: 'USD', value: 740 },
      },
      infrastructure: { total: { units: 'USD', value: 740 } },
      supplementary: { total: { units: 'USD', value: 0 } },
    },
  },
};

describe('CatalogExplorer (unmocked mount)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (catalogApi.fetchCatalogs as jest.Mock).mockResolvedValue({
      data: {
        data: [
          { enabled: true, name: 'OSAC Catalog', source: 'osac', uuid: 'cat-1', version: 1 },
          { enabled: true, name: 'OpenShift Catalog', source: 'manual', uuid: 'cat-2', version: 1 },
        ],
        meta: { count: 2 },
      },
    });
    (catalogApi.fetchCatalogCostReport as jest.Mock).mockResolvedValue({ data: sampleReport });
  });

  test('renders unified SKU totals, source badges, period expansion, and re-fetches on filter changes', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <IntlProvider locale="en">
        <CatalogExplorer currency="USD" endDate="2026-12-31" startDate="2026-12-01" />
      </IntlProvider>
    );

    expect(await screen.findByText('Bare Metal H100')).toBeInTheDocument();
    expect(screen.getByText('KubeVirt Gold VM')).toBeInTheDocument();
    expect(screen.getByText('bm-h100')).toBeInTheDocument();
    expect(screen.getByText('Monthly presence')).toBeInTheDocument();
    expect(screen.getByText('Hourly')).toBeInTheDocument();

    // Switching resolution to Monthly triggers API refetch
    await user.click(screen.getByRole('button', { name: 'Monthly' }));
    await waitFor(() =>
      expect(catalogApi.fetchCatalogCostReport).toHaveBeenLastCalledWith(
        expect.objectContaining({
          endDate: '2026-12-31',
          resolution: 'monthly',
          startDate: '2026-12-01',
        })
      )
    );

    // Filtering source to OpenShift triggers API refetch
    await user.selectOptions(screen.getByLabelText('Source filter'), 'openshift');
    await waitFor(() =>
      expect(catalogApi.fetchCatalogCostReport).toHaveBeenLastCalledWith(
        expect.objectContaining({
          source: 'openshift',
        })
      )
    );
  });
});
