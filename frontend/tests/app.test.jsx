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
