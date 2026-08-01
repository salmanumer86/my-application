import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // Silence the expected console.error in the failure path.
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the Get Message button and the CRUD section', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Get Message' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Items' })).toBeInTheDocument();
  });

  it('shows the fetched message on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        json: () => Promise.resolve({ message: 'Hello World!' })
      })
    );
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Get Message' }));

    expect(await screen.findByText('Hello World!')).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith('/api/hello-world');
  });

  it('shows an error message when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Get Message' }));

    expect(await screen.findByText('Error getting message')).toBeInTheDocument();
  });
});
