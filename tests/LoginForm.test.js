/**
 * @jest-environment jsdom
 */

// =========================================================
// 📁 tests/LoginForm.test.js — FRONTEND UNIT TEST
// =========================================================
// This test file shows how we test React UI components.
//
// In unit testing a frontend component:
//   1. We RENDER the component in a fake browser.
//   2. We check if the inputs & buttons are visible on the page.
//   3. We simulate a user typing into input fields.
//   4. We simulate clicking buttons and check if the expected
//      actions or errors occurred.
// =========================================================

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'; // Extra matchers like .toBeInTheDocument()
import LoginForm from '../components/LoginForm';

describe('🧪 FRONTEND UNIT TEST: <LoginForm />', () => {
  
  // ───────────────────────────────────────────────────────
  // SCENARIO 1: "Render component"
  // Goal: Make sure the form items show up on screen
  // ───────────────────────────────────────────────────────
  test('renders email input, password input, and login button', () => {
    // 1. Render the LoginForm component
    render(<LoginForm />);

    // 2. Query the DOM for the inputs using their label text
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/password/i);
    
    // 3. Query the DOM for the login button using its text
    const loginButton = screen.getByRole('button', { name: /login/i });

    // 4. Assert (verify) that they exist in our fake browser
    expect(emailInput).toBeInTheDocument();
    expect(passwordInput).toBeInTheDocument();
    expect(loginButton).toBeInTheDocument();
  });

  // ───────────────────────────────────────────────────────
  // SCENARIO 2: "User sees error message on invalid login"
  // Goal: Click "Login" with empty inputs and verify the error shows up
  // ───────────────────────────────────────────────────────
  test('displays an error message when fields are left blank and submitted', () => {
    // 1. Render the LoginForm component
    render(<LoginForm />);

    // 2. Get the login button
    const loginButton = screen.getByRole('button', { name: /login/i });

    // 3. Click the login button (without typing anything first)
    fireEvent.click(loginButton);

    // 4. Look for the error banner using its custom test ID attribute
    const errorMessage = screen.getByTestId('error-message');

    // 5. Verify the error banner exists and contains the correct text
    expect(errorMessage).toBeInTheDocument();
    expect(errorMessage).toHaveTextContent(/please fill in all fields!/i);
  });

  // ───────────────────────────────────────────────────────
  // SCENARIO 3: "Login button click triggers action"
  // Goal: Type text, click submit, and verify onSubmit callback fires
  // ───────────────────────────────────────────────────────
  test('triggers onSubmit callback with user input on successful submission', () => {
    // 1. Create a "mock function" (a spy function) to check if it gets called
    const mockOnSubmit = jest.fn();

    // 2. Render the LoginForm, passing the mock function as a prop
    render(<LoginForm onSubmit={mockOnSubmit} />);

    // 3. Find the input fields and the submit button
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const loginButton = screen.getByRole('button', { name: /login/i });

    // 4. Simulate a user typing:
    // Change input values (fire a 'change' event)
    fireEvent.change(emailInput, { target: { value: 'sara@school.com' } });
    fireEvent.change(passwordInput, { target: { value: 'securepassword123' } });

    // 5. Simulate clicking the login button
    fireEvent.click(loginButton);

    // 6. Verify that our onSubmit function was indeed called exactly 1 time
    expect(mockOnSubmit).toHaveBeenCalledTimes(1);

    // 7. Verify that it was called with the correct data (the typed email & password)
    expect(mockOnSubmit).toHaveBeenCalledWith({
      email: 'sara@school.com',
      password: 'securepassword123',
    });
  });
});
