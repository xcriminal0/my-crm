import { defineObject, FieldType } from 'twenty-sdk/define';

import {
  APP_DISPLAY_NAME,
  PORTAL_SESSION_OBJECT_UNIVERSAL_IDENTIFIER,
} from 'src/constants/universal-identifiers';

export default defineObject({
  universalIdentifier: PORTAL_SESSION_OBJECT_UNIVERSAL_IDENTIFIER,
  nameSingular: 'portalSession',
  namePlural: 'portalSessions',
  labelSingular: 'Portal Session',
  labelPlural: 'Portal Sessions',
  description: 'Persists the auth session for an end user of the portal app',
  icon: 'IconKey',
  fields: [
    {
      universalIdentifier: '11111111-1111-4111-8111-111111111111',
      name: 'crmUserId',
      label: 'CRM User ID',
      type: FieldType.TEXT,
      description: 'The Twenty CRM user.id of the workspace member using the app',
      icon: 'IconUser',
    },
    {
      universalIdentifier: '22222222-2222-4222-8222-222222222222',
      name: 'appUserId',
      label: 'App User ID',
      type: FieldType.TEXT,
      description: 'The end-user id returned by the external API',
      icon: 'IconUser',
    },
    {
      universalIdentifier: '33333333-3333-4333-8333-333333333333',
      name: 'email',
      label: 'Email',
      type: FieldType.TEXT,
      description: 'Cached for display in the dashboard',
      icon: 'IconMail',
    },
    {
      universalIdentifier: '44444444-4444-4444-8444-444444444444',
      name: 'token',
      label: 'Token',
      type: FieldType.TEXT,
      description: 'Bearer token returned by the external API',
      icon: 'IconKey',
    },
    {
      universalIdentifier: '55555555-5555-4555-8555-555555555555',
      name: 'expiresAt',
      label: 'Expires At',
      type: FieldType.DATE_TIME,
      description: 'When the session expires (ISO-8601)',
      icon: 'IconCalendar',
    },
  ],
  labelIdentifierFieldMetadataUniversalIdentifier:
    '33333333-3333-4333-8333-333333333333',
});

// Reference APP_DISPLAY_NAME to keep tree-shaker honest during the first sync.
void APP_DISPLAY_NAME;
