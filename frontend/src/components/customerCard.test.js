import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import CustomerCard from './customerCard';
import api from '../api';

jest.mock('../api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

jest.mock('./appBarPage', () => ({
  __esModule: true,
  default: ({ children }) => <>{children}</>,
}));

test('customer search can replace a query without losing names from the full list', async () => {
  api.get.mockImplementation((path) => Promise.resolve({
    data: path.includes('vendorDetails') ? [] : [
      { customer_name: 'Alpha Cooling', shop_address: 'Address A' },
      { customer_name: 'Beta Cooling', shop_address: 'Address B' },
    ],
  }));

  await act(async () => {
    render(<CustomerCard />);
    for (let i = 0; i < 4; i += 1) await Promise.resolve();
  });
  const search = await screen.findByRole('textbox', { name: 'Search by Customer Name' });
  await waitFor(() => expect(screen.getByText('Alpha Cooling')).toBeInTheDocument());

  fireEvent.change(search, { target: { value: 'Alpha' } });
  expect(screen.getByText('Alpha Cooling')).toBeInTheDocument();
  expect(screen.queryByText('Beta Cooling')).not.toBeInTheDocument();

  fireEvent.change(search, { target: { value: 'Beta' } });
  expect(screen.getByText('Beta Cooling')).toBeInTheDocument();
  expect(screen.queryByText('Alpha Cooling')).not.toBeInTheDocument();
});
