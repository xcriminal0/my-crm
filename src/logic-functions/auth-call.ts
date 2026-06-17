import { defineLogicFunction } from 'twenty-sdk/define';

import { AUTH_CALL_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';

type AuthAction = 'login' | 'signup' | 'logout' | 'me';

interface AuthSession {
  appUserId: string;
  email: string;
  token: string;
  expiresAt: string;
}

interface AuthResult {
  ok: boolean;
  session?: AuthSession;
  error?: { code: string; message: string };
}

const NOT_CONFIGURED: AuthResult = {
  ok: false,
  error: {
    code: 'NOT_CONFIGURED',
    message: 'External API endpoints are not configured yet',
  },
};

// Manual callable logic function. The front component invokes this through
// the typed RPC bridge once the wiring is in place.
//
// TODO: dispatch to the external API once endpoints are provided.
// Expected shape:
//   const baseUrl = process.env.PORTAL_API_URL;
//   const endpoints: Record<AuthAction, string> = {
//     login:  `${baseUrl}/TODO-login`,
//     signup: `${baseUrl}/TODO-signup`,
//     logout: `${baseUrl}/TODO-logout`,
//     me:     `${baseUrl}/TODO-me`,
//   };
//   const response = await fetch(endpoints[action], { ... });
//   return { ok: true, session: mapToSession(response) };
export default defineLogicFunction({
  universalIdentifier: AUTH_CALL_LOGIC_FUNCTION_UNIVERSAL_IDENTIFIER,
  name: 'authCall',
  description: 'Proxy to the external portal auth API',
  handler: async (_input: { action: AuthAction; payload: Record<string, unknown> }): Promise<AuthResult> => {
    return NOT_CONFIGURED;
  },
});
