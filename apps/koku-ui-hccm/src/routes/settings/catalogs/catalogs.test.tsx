import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as catalogApi from 'api/catalogs';
import React from 'react';
import { IntlProvider } from 'react-intl';

import { Catalogs } from './catalogs';

jest.mock('api/catalogs', () => ({
  ...jest.requireActual('api/catalogs'),
  createCatalog: jest.fn(),
  createCatalogItem: jest.fn(),
  deleteCatalog: jest.fn(),
  deleteCatalogItem: jest.fn(),
  fetchCatalogAffectedPriceLists: jest.fn(),
  fetchCatalogDetail: jest.fn(),
  fetchCatalogItemAffectedPriceLists: jest.fn(),
  fetchCatalogs: jest.fn(),
  updateCatalog: jest.fn(),
  updateCatalogItem: jest.fn(),
}));

const osacCatalog: catalogApi.CatalogData = {
  description: 'Auto-synced from OSAC',
  enabled: true,
  external_catalog_id: 'osac-default',
  item_count: 1,
  name: 'OSAC Catalog',
  source: 'osac',
  uuid: 'cat-osac-1',
  version: 2,
};

const manualCatalog: catalogApi.CatalogData = {
  description: 'Custom enterprise SKUs',
  enabled: true,
  external_catalog_id: null,
  item_count: 1,
  name: 'Custom Catalog',
  source: 'manual',
  uuid: 'cat-manual-1',
  version: 1,
};

const osacDetail: catalogApi.CatalogDetailData = {
  ...osacCatalog,
  items: [
    {
      catalog_uuid: 'cat-osac-1',
      description: 'GPU VM',
      external_sku: 'osac-vm-a100',
      name: 'GPU VM A100',
      object_type: 'VM',
      published: true,
      source: 'osac',
      uuid: 'item-osac-1',
    },
  ],
};

const manualDetail: catalogApi.CatalogDetailData = {
  ...manualCatalog,
  items: [
    {
      catalog_uuid: 'cat-manual-1',
      description: 'Dedicated bare metal',
      external_sku: 'bm-gold-node',
      name: 'Bare Metal Gold',
      object_type: 'node',
      published: true,
      source: 'manual',
      uuid: 'item-manual-1',
    },
  ],
};

describe('Catalogs (unmocked mount)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (catalogApi.fetchCatalogs as jest.Mock).mockResolvedValue({
      data: { data: [osacCatalog, manualCatalog], meta: { count: 2 } },
    });
    (catalogApi.fetchCatalogDetail as jest.Mock).mockImplementation((uuid: string) =>
      Promise.resolve({ data: uuid === 'cat-osac-1' ? osacDetail : manualDetail })
    );
    (catalogApi.updateCatalog as jest.Mock).mockResolvedValue({
      data: { ...osacDetail, enabled: false },
    });
    (catalogApi.fetchCatalogAffectedPriceLists as jest.Mock).mockResolvedValue({
      data: {
        affected_price_lists: [{ name: 'Q4 Price List', uuid: 'pl-1' }],
        catalog_uuid: 'cat-manual-1',
      },
    });
    (catalogApi.deleteCatalog as jest.Mock).mockResolvedValue({ status: 204 });
  });

  test('renders OSAC read-only catalog and manual catalog, toggles enabled on OSAC, and previews affected price lists on delete', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <IntlProvider locale="en">
        <Catalogs canWrite />
      </IntlProvider>
    );

    expect(await screen.findByText('OSAC Catalog')).toBeInTheDocument();
    expect(screen.getByText('Custom Catalog')).toBeInTheDocument();
    expect(screen.getByText('OSAC (Read-only)')).toBeInTheDocument();
    expect(screen.getByText('Manual')).toBeInTheDocument();

    // Toggling enabled on OSAC catalog is allowed and sends PATCH
    const osacSwitch = screen.getByLabelText(/OSAC Catalog/);
    await user.click(osacSwitch);
    await waitFor(() =>
      expect(catalogApi.updateCatalog).toHaveBeenCalledWith('cat-osac-1', { enabled: false })
    );

    // Viewing OSAC catalog items shows read-only notice and NO "Add catalog item" button
    await user.click(screen.getByText('OSAC Catalog'));
    expect(await screen.findByText(/catalog details and items are read-only/i)).toBeInTheDocument();
    expect(screen.getByText('osac-vm-a100')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /add catalog item/i })).not.toBeInTheDocument();

    // Viewing Manual catalog items exposes "Add catalog item" button
    await user.click(screen.getByText('Custom Catalog'));
    expect(await screen.findByText('bm-gold-node')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add catalog item/i })).toBeInTheDocument();

    // Deleting manual catalog previews affected price lists before confirming
    const deleteButtons = screen.getAllByRole('button', { name: 'Delete' });
    await user.click(deleteButtons[0]);

    expect(await screen.findByText('Q4 Price List')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Delete$/ }));
    await waitFor(() => expect(catalogApi.deleteCatalog).toHaveBeenCalledWith('cat-manual-1'));
  });
});
