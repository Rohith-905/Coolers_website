import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AddCustomers from './addCustomers';
import { apiFetch } from '../api';

jest.mock('../api', () => ({
  apiFetch: jest.fn(),
}));

jest.mock('./appBarPage', () => ({
  __esModule: true,
  default: ({ children }) => <>{children}</>,
}));

const jsonResponse = (data) => ({
  ok: true,
  status: 200,
  json: async () => data,
});

const getInput = (container, selector) => container.querySelector(selector);

const setCustomer = (container, name) => {
  fireEvent.change(getInput(container, '[role="combobox"]'), { target: { value: name } });
};

test('a new customer invoice does not reuse the previous customer balance', async () => {
  apiFetch.mockImplementation(async (path) => {
    if (path === '/api/customerDetails') {
      return jsonResponse([
        { customer_name: 'Customer A', shop_address: 'A address' },
        { customer_name: 'Customer B', shop_address: 'B address' },
      ]);
    }
    if (path === '/api/vendorDetails') return jsonResponse([]);
    if (path === '/api/coolers_available') {
      return jsonResponse([{ model_name: 'Model 1', quantity: 5 }]);
    }
    if (path.startsWith('/api/get_amountDetails?')) {
      const name = new URLSearchParams(path.split('?')[1]).get('name');
      return jsonResponse({ amount: name === 'Customer A' ? 50 : 0 });
    }
    throw new Error(`Unexpected API request: ${path}`);
  });

  const { container } = render(<AddCustomers />);
  await waitFor(() => expect(apiFetch).toHaveBeenCalledTimes(3));

  setCustomer(container, 'Customer A');
  fireEvent.change(getInput(container, '[name="shop_address"]'), { target: { value: 'A address' } });
  fireEvent.change(getInput(container, '[name="vehicle_number"]'), { target: { value: 'A-123' } });
  fireEvent.change(getInput(container, '[name="date"]'), { target: { value: '2026-12-02' } });
  fireEvent.change(container.querySelectorAll('[role="combobox"]')[1], { target: { value: 'Model 1' } });
  fireEvent.change(getInput(container, '[name="amount"]'), { target: { value: '100' } });
  fireEvent.change(getInput(container, '[name="quantity"]'), { target: { value: '1' } });
  fireEvent.click(screen.getByRole('button', { name: 'add' }));

  fireEvent.click(screen.getByRole('button', { name: 'Print Receipt' }));
  await screen.findByText('Billing Details');
  expect(screen.getByText('Due Amount:')).toBeInTheDocument();
  expect(screen.getByText('50')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Back' }));
  setCustomer(container, 'Customer B');
  fireEvent.click(screen.getByRole('button', { name: 'Print Receipt' }));

  await screen.findByText('Billing Details');
  expect(screen.queryByText('Due Amount:')).not.toBeInTheDocument();
  expect(screen.queryByText('50')).not.toBeInTheDocument();
  expect(apiFetch).toHaveBeenCalledWith(expect.stringContaining('name=Customer+B'));
});
