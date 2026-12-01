import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

test('the register navigation opens the registration form', () => {
  render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Register' }));

  expect(screen.getByRole('heading', { name: 'Register' })).toBeInTheDocument();
  expect(screen.getByRole('textbox', { name: /username/i })).toBeRequired();
  expect(screen.getByPlaceholderText('Password')).toHaveAttribute('type', 'password');
});
