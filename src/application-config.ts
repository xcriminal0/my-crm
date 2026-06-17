import { defineApplication } from 'twenty-sdk/define';

import {
  APP_DESCRIPTION,
  APP_DISPLAY_NAME,
  APPLICATION_UNIVERSAL_IDENTIFIER,
  PORTAL_API_URL_VARIABLE_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineApplication({
  universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
  displayName: APP_DISPLAY_NAME,
  description: APP_DESCRIPTION,
  applicationVariables: {
    PORTAL_API_URL: {
      universalIdentifier: PORTAL_API_URL_VARIABLE_UNIVERSAL_IDENTIFIER,
      description: 'Base URL of the external portal auth API',
      value: 'https://example.com',
    },
  },
});
