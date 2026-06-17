import { CoreApiClient } from 'twenty-client-sdk/core';
import { MetadataApiClient } from 'twenty-client-sdk/metadata';
import { APPLICATION_UNIVERSAL_IDENTIFIER } from 'src/constants/universal-identifiers';
import { describe, expect, it } from 'vitest';

describe('App installation', () => {
  it('should find the installed app in the applications list', async () => {
    const client = new MetadataApiClient();

    const result = await client.query({
      findManyApplications: {
        id: true,
        name: true,
        universalIdentifier: true,
      },
    });

    const app = result.findManyApplications.find(
      (a: { universalIdentifier: string }) =>
        a.universalIdentifier === APPLICATION_UNIVERSAL_IDENTIFIER,
    );

    expect(app).toBeDefined();
  });
});

describe('CoreApiClient', () => {
  it('should support CRUD on standard objects', async () => {
    const client = new CoreApiClient();

    const created = await client.mutation({
      createNote: {
        __args: { data: { title: 'Integration test note' } },
        id: true,
      },
    });
    expect(created.createNote.id).toBeDefined();

    await client.mutation({
      destroyNote: {
        __args: { id: created.createNote.id },
        id: true,
      },
    });
  });
});

describe('PortalSession', () => {
  it('should support CRUD on PortalSession', async () => {
    const client = new CoreApiClient();

    // The CoreApiClient's response types are typed `T | undefined` and the
    // regenerated client may not yet have a strict type for the
    // createPortalSession return shape, so we cast the responses to `any`.
    const created: any = await client.mutation({
      createPortalSession: {
        __args: {
          data: {
            crmUserId: 'test-crm-user',
            appUserId: 'test-app-user',
            email: 'test@example.com',
            token: 'test-token',
            expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
          },
        },
        id: true,
        crmUserId: true,
        appUserId: true,
        email: true,
        token: true,
        expiresAt: true,
      },
    });
    expect(created.createPortalSession.id).toBeDefined();
    expect(created.createPortalSession.email).toBe('test@example.com');

    const updated: any = await client.mutation({
      updatePortalSession: {
        __args: {
          id: created.createPortalSession.id,
          data: { email: 'updated@example.com' },
        },
        id: true,
        email: true,
      },
    });
    expect(updated.updatePortalSession.email).toBe('updated@example.com');

    await client.mutation({
      destroyPortalSession: {
        __args: { id: created.createPortalSession.id },
        id: true,
      },
    });
  });
});
