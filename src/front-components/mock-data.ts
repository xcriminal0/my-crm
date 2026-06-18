// Mock users for the demo. The real `authCall` logic function will replace
// this with a network call to the external backend once the endpoints are
// provided. Until then, the front component validates against this list so
// the login/signup flow can be exercised end-to-end in the browser.
//
// State is module-level: MOCK_USERS is a constant, and signedUpUsers is an
// in-memory list that grows when someone signs up. Both are reset on a
// full page reload (same constraint as the session store).

export interface MockUser {
  email: string;
  password: string;
  name: string | null;
  appUserId: string;
}

export const MOCK_USERS: readonly MockUser[] = [
  {
    email: 'demo@example.com',
    password: 'demo123',
    name: 'Demo User',
    appUserId: 'app-user-demo',
  },
  {
    email: 'test@example.com',
    password: 'test123',
    name: 'Test User',
    appUserId: 'app-user-test',
  },
  {
    email: 'admin@gmail.com',
    password: 'admin123',
    name: 'Admin User',
    appUserId: 'app-user-admin',
  },
];

// Users created via the demo signup form. Cleared on page reload.
const signedUpUsers: MockUser[] = [];

export const findMockUser = (email: string, password: string): MockUser | null => {
  const normalised = email.trim().toLowerCase();
  return (
    MOCK_USERS.find(
      (u) => u.email.toLowerCase() === normalised && u.password === password,
    ) ??
    signedUpUsers.find(
      (u) => u.email.toLowerCase() === normalised && u.password === password,
    ) ??
    null
  );
};

export const findMockUserByEmail = (email: string): MockUser | null => {
  const normalised = email.trim().toLowerCase();
  return (
    MOCK_USERS.find((u) => u.email.toLowerCase() === normalised) ??
    signedUpUsers.find((u) => u.email.toLowerCase() === normalised) ??
    null
  );
};

export const addMockUser = (
  email: string,
  password: string,
  name: string | null,
): MockUser => {
  const user: MockUser = {
    email: email.trim(),
    password,
    name: name?.trim() || null,
    appUserId: `app-user-${Date.now()}`,
  };
  signedUpUsers.push(user);
  return user;
};
