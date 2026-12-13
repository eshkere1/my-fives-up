import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  localStorage.clear();
});

test('renders the new item form', () => {
  render(<App />);
  expect(screen.getByRole('textbox', { name: /new item/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
});

test('adds tasks, clears the input, toggles and deletes selected tasks', () => {
  const originalCrypto = Object.getOwnPropertyDescriptor(globalThis, 'crypto');
  const randomUUID = jest.fn()
    .mockReturnValueOnce('first-id')
    .mockReturnValueOnce('second-id');
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: { randomUUID } });

  try {
    const view = render(<App />);
    const input = screen.getByRole('textbox', { name: /new item/i });
    const addButton = screen.getByRole('button', { name: /add/i });
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);

    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(addButton);
    expect(randomUUID).not.toHaveBeenCalled();

    for (const title of ['First task', 'Second task']) {
      fireEvent.change(input, { target: { value: title } });
      fireEvent.click(addButton);
      expect(input).toHaveValue('');
      expect(screen.getByRole('checkbox', { name: title })).not.toBeChecked();
    }

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(randomUUID).toHaveBeenCalledTimes(2);
    expect(JSON.parse(localStorage.getItem('ITEMS'))).toEqual([
      { id: 'first-id', title: 'First task', completed: false },
      { id: 'second-id', title: 'Second task', completed: false },
    ]);

    const firstCheckbox = screen.getByRole('checkbox', { name: 'First task' });
    const secondCheckbox = screen.getByRole('checkbox', { name: 'Second task' });
    fireEvent.click(firstCheckbox);
    expect(firstCheckbox).toBeChecked();
    expect(secondCheckbox).not.toBeChecked();
    expect(JSON.parse(localStorage.getItem('ITEMS'))[0].completed).toBe(true);

    fireEvent.click(firstCheckbox);
    expect(firstCheckbox).not.toBeChecked();
    expect(secondCheckbox).not.toBeChecked();

    const firstTask = firstCheckbox.closest('li');
    fireEvent.click(within(firstTask).getByRole('button', { name: /delete/i }));
    expect(screen.queryByRole('checkbox', { name: 'First task' })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Second task' })).not.toBeChecked();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem('ITEMS'))).toEqual([
      { id: 'second-id', title: 'Second task', completed: false },
    ]);

    fireEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem('ITEMS'))).toEqual([]);
    view.unmount();
    render(<App />);
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  } finally {
    if (originalCrypto) Object.defineProperty(globalThis, 'crypto', originalCrypto);
    else delete globalThis.crypto;
  }
});

test('restores saved tasks and their completed state on reopening', () => {
  localStorage.setItem('ITEMS', JSON.stringify([
    { id: 'saved-id', title: 'Saved task', completed: true },
  ]));

  const view = render(<App />);
  expect(screen.getByRole('checkbox', { name: 'Saved task' })).toBeChecked();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Saved task' }));
  view.unmount();

  render(<App />);
  expect(screen.getByRole('checkbox', { name: 'Saved task' })).not.toBeChecked();
});
