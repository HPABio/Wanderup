import type { CollectionConfig } from 'payload'

/** Admins manage users and settings; the editorial team (redaktion) edits content. */
export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Benutzer', plural: 'Benutzer' },
  admin: { useAsTitle: 'email', group: 'Einstellungen' },
  auth: true,
  access: {
    create: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
    read: ({ req }) => Boolean(req.user),
    update: ({ req, id }) => req.user?.role === 'admin' || req.user?.id === id,
  },
  fields: [
    { name: 'name', type: 'text', label: 'Name' },
    {
      name: 'role',
      type: 'select',
      label: 'Rolle',
      required: true,
      defaultValue: 'redaktion',
      options: [
        { label: 'Administration', value: 'admin' },
        { label: 'Redaktion', value: 'redaktion' },
      ],
      access: { update: ({ req }) => req.user?.role === 'admin' },
    },
  ],
}
