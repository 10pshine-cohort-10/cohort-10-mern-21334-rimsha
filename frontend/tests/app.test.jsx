import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App';
import { AuthProvider } from '../src/context/AuthContext';
import * as client from '../src/api/client';

// Quill needs a real browser, so a textarea stands in for it.
jest.mock('react-quill-new', () => function Editor({ value, onChange }) {
  return <textarea aria-label="Content" value={value} onChange={(e) => onChange(e.target.value)} />;
});

const user = { id: 1, name: 'Sam', email: 'sam@example.com', created_at: '2026-01-01T00:00:00Z' };
const note = { id: 1, title: 'Groceries', content: '<p>Milk</p><p>Eggs</p>', updated_at: user.created_at };

let responses;
let request;

const open = (path, { signedIn = true } = {}) => {
  if (signedIn) client.tokenStore.set('token');
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
};

beforeEach(() => {
  responses = {
    'GET /auth/me': user,
    'GET /notes?q=': [note],
    'GET /notes/1': note,
  };
  request = jest.spyOn(client, 'request').mockImplementation(async (path, options = {}) => {
    const key = `${options.method || 'GET'} ${path}`;
    const response = responses[key];
    if (response instanceof Error) throw response;
    return response ?? null;
  });
});

describe('authentication screens', () => {
  it('redirects visitors to the login page', async () => {
    open('/', { signedIn: false });
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('logs in and shows the dashboard', async () => {
    responses['POST /auth/login'] = { token: 't', user };
    open('/login', { signedIn: false });

    await userEvent.type(screen.getByLabelText('Email'), user.email);
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
  });

  it('shows the error when signup fails', async () => {
    responses['POST /auth/signup'] = new Error('Email is already registered');
    open('/signup', { signedIn: false });

    await userEvent.type(screen.getByLabelText('Name'), 'Sam');
    await userEvent.type(screen.getByLabelText('Email'), user.email);
    await userEvent.type(screen.getByLabelText('Password'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email is already registered');
  });

  it('logs out', async () => {
    open('/');
    await userEvent.click(await screen.findByRole('button', { name: 'Log out' }));
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(client.tokenStore.get()).toBeNull();
  });
});

describe('dashboard', () => {
  it('lists notes with a plain text preview and searches them', async () => {
    responses['GET /notes?q=zzz'] = [];
    open('/');

    expect(await screen.findByText('Milk Eggs')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Search notes'), 'zzz');
    expect(await screen.findByText('No notes match your search.')).toBeInTheDocument();
  });

  it('deletes a note after confirmation', async () => {
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    open('/');

    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));

    await waitFor(() => expect(screen.queryByText('Groceries')).not.toBeInTheDocument());
    expect(request).toHaveBeenCalledWith('/notes/1', { method: 'DELETE' });
  });
});

describe('export, import and sorting', () => {
  const chooseFile = async (text) => {
    const file = new File([text], 'notes.json', { type: 'application/json' });
    // jsdom does not implement File.text().
    file.text = async () => text;
    await userEvent.upload(screen.getByLabelText('Import file'), file);
  };

  it('sorts notes by title', async () => {
    responses['GET /notes?q='] = [note, { ...note, id: 2, title: 'Apples' }];
    open('/');
    await screen.findByText('Groceries');

    await userEvent.selectOptions(screen.getByLabelText('Sort notes'), 'title');

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent))
      .toEqual(['Apples', 'Groceries']);
  });

  it('downloads all notes as a file', async () => {
    responses['GET /notes'] = [note];
    URL.createObjectURL = jest.fn(() => 'blob:notes');
    URL.revokeObjectURL = jest.fn();
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    open('/');

    await userEvent.click(await screen.findByRole('button', { name: 'Export' }));

    await waitFor(() => expect(click).toHaveBeenCalled());
  });

  it('imports notes from a file and reports a bad file', async () => {
    responses['POST /notes/import'] = { imported: 1 };
    open('/');
    await screen.findByText('Groceries');

    await chooseFile('not json');
    expect(await screen.findByRole('alert')).toHaveTextContent('not a valid notes file');

    await chooseFile(JSON.stringify({ notes: [{ title: 'A', content: '' }] }));
    expect(await screen.findByRole('status')).toHaveTextContent('Imported 1 note.');
  });
});

describe('note editor and profile', () => {
  it('creates a note and returns to the dashboard', async () => {
    open('/notes/new');

    await userEvent.type(await screen.findByLabelText('Title'), 'New idea');
    await userEvent.type(screen.getByLabelText('Content'), 'Body');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Groceries')).toBeInTheDocument();
    expect(request).toHaveBeenCalledWith('/notes', {
      method: 'POST',
      body: { title: 'New idea', content: 'Body' },
    });
  });

  it('loads an existing note and keeps the editor open if saving fails', async () => {
    responses['PUT /notes/1'] = new Error('Could not save');
    open('/notes/1');

    expect(await screen.findByDisplayValue('Groceries')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(await screen.findByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('shows the user profile', async () => {
    open('/profile');
    expect(await screen.findByText(/Member since/)).toBeInTheDocument();
    expect(screen.getByText(user.email)).toBeInTheDocument();
  });
});
