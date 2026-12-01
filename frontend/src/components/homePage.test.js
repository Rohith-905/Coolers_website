import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import Home from './homePage';
import api from '../api';

jest.mock('../api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn() },
}));

jest.mock('./appBarPage', () => ({
  __esModule: true,
  default: ({ children }) => <>{children}</>,
}));

jest.mock('./soldCoolerInfo', () => () => null);

test('inventory search stays applied after refresh and ignores duplicate stock submissions', async () => {
  const updatedInventory = [
    { model_name: 'Tower', quantity: 2 },
    { model_name: 'Desert', quantity: 4 },
    { model_name: 'Tower Plus', quantity: 3 },
  ];
  api.get
    .mockResolvedValueOnce({ data: updatedInventory.slice(0, 2) })
    .mockResolvedValueOnce({ data: updatedInventory });
  let finishPost;
  api.post.mockImplementation(() => new Promise((resolve) => { finishPost = resolve; }));

  let view;
  await act(async () => {
    view = render(<Home />);
    await Promise.resolve();
  });

  const search = screen.getByRole('textbox', { name: 'Search by Cooler Name' });
  fireEvent.change(search, { target: { value: 'Tower' } });
  expect(screen.getByText('Tower')).toBeInTheDocument();
  expect(screen.queryByText('Desert')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Add Coolers' }));
  fireEvent.change(view.container.querySelector('[role="combobox"]'), { target: { value: 'Tower Plus' } });
  fireEvent.change(view.container.querySelector('[name="quantity"]'), { target: { value: '3' } });
  const submit = screen.getByRole('button', { name: 'Submit' });
  fireEvent.click(submit);
  fireEvent.click(submit);
  expect(api.post).toHaveBeenCalledTimes(1);

  await act(async () => {
    finishPost({ status: 201 });
  });
  await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
  expect(screen.getByText('Tower Plus')).toBeInTheDocument();
  expect(screen.queryByText('Desert')).not.toBeInTheDocument();
});
