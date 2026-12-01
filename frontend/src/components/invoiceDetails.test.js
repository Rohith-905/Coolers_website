import React from 'react';
import { render, screen } from '@testing-library/react';
import InvoiceDetailsByNumber from './invoiceDetails';

test('saved invoice renders without invalid table nesting', () => {
  const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
  const details = {
    customer_name: 'Customer A',
    shop_address: 'A address',
    vehicle_number: 'A-123',
    date: '2026-12-02',
    additional_details_json: JSON.stringify([{ model_name: 'Model 1', amount: 100, quantity: 1 }]),
    overallTotalAmount: 100,
    dueAmount: 0,
    paidAmount: 100,
  };

  try {
    render(
      <InvoiceDetailsByNumber
        selectedCustomer
        details={details}
        invoiceNumber="INV-TEST"
        setSelectedCustomer={() => {}}
      />,
    );

    expect(screen.getByText('Billing Details')).toBeInTheDocument();
    expect(consoleError.mock.calls.flat().join(' ')).not.toMatch(/validateDOMNesting/);
  } finally {
    consoleError.mockRestore();
  }
});
