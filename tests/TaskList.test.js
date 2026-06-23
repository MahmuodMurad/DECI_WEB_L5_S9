/**
 * @jest-environment jsdom
 */

// =========================================================
// 📁 tests/TaskList.test.js — RTL & MSW API Mocking Test
// =========================================================

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { setupServer } from 'msw/node';
import { rest } from 'msw';
import TaskList from '../components/TaskList';

// Polyfill fetch for node environments where global.fetch might be undefined
import 'whatwg-fetch'; 

// ─────────────────────────────────────────────────────────
// 4️⃣ MSW Mocking Server Setup
// Define default success handlers
// ─────────────────────────────────────────────────────────
const server = setupServer(
  rest.get('/api/tasks', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json([{ id: 1, title: 'Mock Task' }])
    );
  }),
  rest.post('/api/tasks', async (req, res, ctx) => {
    const { title } = await req.json();
    return res(
      ctx.status(201),
      ctx.json({ id: 2, title: title || 'New Task' })
    );
  })
);

// Start MSW mock server before all tests, reset between tests, and close at the end
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('🧪 FRONTEND TESTS: <TaskList /> (with RTL & MSW)', () => {

  // ───────────────────────────────────────────────────────
  // 3️⃣ Frontend UI Rendering Test
  // ───────────────────────────────────────────────────────
  test('renders header "Tasks" and initial mock task list items', async () => {
    render(<TaskList />);

    // Check if the component title is rendered
    expect(screen.getByText('Tasks')).toBeInTheDocument();

    // Verify task is loaded and displayed on the screen (async due to fetch)
    const taskItem = await screen.findByText('Mock Task');
    expect(taskItem).toBeInTheDocument();
  });

  // ───────────────────────────────────────────────────────
  // 3️⃣ UI Interactions Test
  // ───────────────────────────────────────────────────────
  test('allows typing a task name and submitting to add it to the list', async () => {
    render(<TaskList />);

    // Wait for initial load
    await screen.findByText('Mock Task');

    const input = screen.getByPlaceholderText('Task');
    const addButton = screen.getByRole('button', { name: /add/i });

    // Type a task name and click Add
    fireEvent.change(input, { target: { value: 'New Task' } });
    fireEvent.click(addButton);

    // Verify the new task is added dynamically to the UI
    const newTaskItem = await screen.findByText('New Task');
    expect(newTaskItem).toBeInTheDocument();
  });

  // ───────────────────────────────────────────────────────
  // 4️⃣ MSW Mocking Scenario: Failure Response (500)
  // ───────────────────────────────────────────────────────
  test('renders error banner when loading tasks fails with a 500 error', async () => {
    // Override the default mock handler to simulate a server crash (500)
    server.use(
      rest.get('/api/tasks', (req, res, ctx) => {
        return res(ctx.status(500));
      })
    );

    render(<TaskList />);

    // Verify the error notification is rendered
    const errorBanner = await screen.findByTestId('error-message');
    expect(errorBanner).toBeInTheDocument();
    expect(errorBanner).toHaveTextContent(/error/i);
  });

  // ───────────────────────────────────────────────────────
  // 4️⃣ MSW Mocking Scenario: Not Found Response (404)
  // ───────────────────────────────────────────────────────
  test('renders error banner when endpoint is not found (404 error)', async () => {
    // Override default mock handler to return 404 Not Found
    server.use(
      rest.get('/api/tasks', (req, res, ctx) => {
        return res(ctx.status(404));
      })
    );

    render(<TaskList />);

    // Verify the error notification contains the 404 message details
    const errorBanner = await screen.findByTestId('error-message');
    expect(errorBanner).toBeInTheDocument();
    expect(errorBanner).toHaveTextContent(/404/);
  });
});
