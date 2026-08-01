import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Crud from './Crud';

const STORAGE_KEY = 'crud.items';

// Helper: add an item through the "add" form the way a user would.
const addItem = async (user, text) => {
  await user.type(screen.getByPlaceholderText('Add an item…'), text);
  await user.click(screen.getByRole('button', { name: 'Add' }));
};

describe('Crud', () => {
  it('renders the empty state when there are no items', () => {
    render(<Crud />);
    expect(screen.getByText('No items yet. Add one above.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('creates a new item and clears the input', async () => {
    const user = userEvent.setup();
    render(<Crud />);

    await addItem(user, 'Buy groceries');

    expect(screen.getByText('Buy groceries')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Add an item…')).toHaveValue('');
    expect(screen.queryByText('No items yet. Add one above.')).not.toBeInTheDocument();
  });

  it('adds new items to the top of the list', async () => {
    const user = userEvent.setup();
    render(<Crud />);

    await addItem(user, 'First');
    await addItem(user, 'Second');

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Second');
    expect(items[1]).toHaveTextContent('First');
  });

  it('does not add blank or whitespace-only items', async () => {
    const user = userEvent.setup();
    render(<Crud />);

    // Empty submit.
    await user.click(screen.getByRole('button', { name: 'Add' }));
    // Whitespace submit.
    await addItem(user, '   ');

    expect(screen.getByText('No items yet. Add one above.')).toBeInTheDocument();
  });

  it('persists items to localStorage', async () => {
    const user = userEvent.setup();
    render(<Crud />);

    await addItem(user, 'Persisted item');

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored).toHaveLength(1);
    expect(stored[0].text).toBe('Persisted item');
  });

  it('reads existing items from localStorage on mount', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([{ id: 1, text: 'Preloaded' }])
    );

    render(<Crud />);

    expect(screen.getByText('Preloaded')).toBeInTheDocument();
  });

  it('falls back to an empty list when localStorage holds invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, 'not-json{');

    render(<Crud />);

    expect(screen.getByText('No items yet. Add one above.')).toBeInTheDocument();
  });

  it('edits an item and saves the change', async () => {
    const user = userEvent.setup();
    render(<Crud />);
    await addItem(user, 'Old text');

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const editBox = screen.getByDisplayValue('Old text');
    await user.clear(editBox);
    await user.type(editBox, 'New text');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByText('New text')).toBeInTheDocument();
    expect(screen.queryByText('Old text')).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))[0].text).toBe('New text');
  });

  it('saves an edit when pressing Enter', async () => {
    const user = userEvent.setup();
    render(<Crud />);
    await addItem(user, 'Before');

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const editBox = screen.getByDisplayValue('Before');
    await user.clear(editBox);
    await user.type(editBox, 'After{Enter}');

    expect(screen.getByText('After')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });

  it('cancels an edit and keeps the original text', async () => {
    const user = userEvent.setup();
    render(<Crud />);
    await addItem(user, 'Keep me');

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const editBox = screen.getByDisplayValue('Keep me');
    await user.clear(editBox);
    await user.type(editBox, 'Discarded');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByText('Keep me')).toBeInTheDocument();
    expect(screen.queryByText('Discarded')).not.toBeInTheDocument();
  });

  it('cancels an edit when pressing Escape', async () => {
    const user = userEvent.setup();
    render(<Crud />);
    await addItem(user, 'Original');

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const editBox = screen.getByDisplayValue('Original');
    await user.type(editBox, ' changed{Escape}');

    expect(screen.getByText('Original')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });

  it('does not save an edit that is empty', async () => {
    const user = userEvent.setup();
    render(<Crud />);
    await addItem(user, 'Non-empty');

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const editBox = screen.getByDisplayValue('Non-empty');
    await user.clear(editBox);
    await user.click(screen.getByRole('button', { name: 'Save' }));

    // Still in edit mode because the empty value was rejected.
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('deletes an item', async () => {
    const user = userEvent.setup();
    render(<Crud />);
    await addItem(user, 'Delete me');

    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(screen.queryByText('Delete me')).not.toBeInTheDocument();
    expect(screen.getByText('No items yet. Add one above.')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(0);
  });

  it('only deletes the targeted item, leaving others intact', async () => {
    const user = userEvent.setup();
    render(<Crud />);
    await addItem(user, 'A');
    await addItem(user, 'B');

    // "B" is at the top; delete it and confirm "A" remains.
    const firstItem = screen.getAllByRole('listitem')[0];
    await user.click(within(firstItem).getByRole('button', { name: 'Delete' }));

    expect(screen.queryByText('B')).not.toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
  });
});
