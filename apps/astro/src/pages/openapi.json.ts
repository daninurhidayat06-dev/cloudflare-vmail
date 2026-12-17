import type { APIRoute } from 'astro'

const errorSchema = {
  type: 'object',
  required: ['error'],
  properties: {
    error: {
      type: 'object',
      required: ['code', 'message'],
      properties: {
        code: { type: 'string', example: 'DOMAIN_NOT_ALLOWED' },
        message: { type: 'string' },
        details: {},
      },
    },
  },
}

const emailSummary = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    from: { type: 'string' },
    subject: { type: 'string' },
    isRead: { type: 'boolean' },
    createdAt: { type: 'string', format: 'date-time' },
  },
}

const email = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    messageFrom: { type: 'string' },
    messageTo: { type: 'string' },
    from: { type: 'string' },
    sender: { type: 'string', nullable: true },
    replyTo: { type: 'string', nullable: true },
    deliveredTo: { type: 'string', nullable: true },
    returnPath: { type: 'string', nullable: true },
    to: { type: 'string', nullable: true },
    cc: { type: 'string', nullable: true },
    bcc: { type: 'string', nullable: true },
    subject: { type: 'string', nullable: true },
    messageId: { type: 'string' },
    inReplyTo: { type: 'string', nullable: true },
    references: { type: 'string', nullable: true },
    date: { type: 'string', nullable: true },
    html: { type: 'string', nullable: true },
    text: { type: 'string', nullable: true },
    isRead: { type: 'boolean' },
    readAt: { type: 'string', format: 'date-time', nullable: true },
    priority: { type: 'string', enum: ['low', 'normal', 'high'] },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
}

const mailboxParam = {
  name: 'address',
  in: 'path',
  required: true,
  schema: { type: 'string', format: 'email' },
  example: 'mbx-ec27cde936323eafd2e6391a@zxylne.my.id',
}

const emailIdParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'string' },
}

const errors = {
  400: {
    description: 'Permintaan tidak valid',
    content: { 'application/json': { schema: errorSchema } },
  },
  401: {
    description: 'Token tidak valid atau kedaluwarsa',
    content: { 'application/json': { schema: errorSchema } },
  },
  404: {
    description: 'Mailbox atau email tidak ditemukan',
    content: { 'application/json': { schema: errorSchema } },
  },
  413: {
    description: 'Body JSON melebihi 16 KB',
    content: { 'application/json': { schema: errorSchema } },
  },
  429: {
    description: 'Terlalu banyak permintaan',
    content: { 'application/json': { schema: errorSchema } },
  },
}

const spec = {
  openapi: '3.1.0',
  info: {
    title: 'Zxylne Mail API',
    version: '2.0.0',
    description:
      'API mailbox sementara di zxylne.my.id. Semua respons error memakai bentuk `{ error: { code, message, details? } }`.',
  },
  servers: [{ url: 'https://mail.zxylne.my.id' }],
  components: {
    securitySchemes: {
      mailboxToken: {
        type: 'http',
        scheme: 'bearer',
        description: 'Token dari POST /api/v1/mailbox atau POST /api/v2/auth/token.',
      },
      adminToken: {
        type: 'http',
        scheme: 'bearer',
        description: 'BATCH_ADMIN_TOKEN, hanya untuk endpoint batch.',
      },
    },
    schemas: {
      EmailSummary: emailSummary,
      Email: email,
      Error: errorSchema,
    },
  },
  paths: {
    '/api/v1/mailbox': {
      post: {
        summary: 'Buat mailbox sementara',
        description: 'Body opsional. Token berlaku 7 hari.',
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  domain: { type: 'string', example: 'zxylne.my.id' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Mailbox dibuat',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                    mailbox: {
                      type: 'object',
                      properties: {
                        address: { type: 'string', format: 'email' },
                        token: { type: 'string' },
                        expiresIn: { type: 'string', example: '7 days' },
                        createdAt: { type: 'string', format: 'date-time' },
                      },
                    },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
    },
    '/api/v1/mailbox/{address}/emails': {
      get: {
        summary: 'Daftar email (v1)',
        security: [{ mailboxToken: [] }],
        parameters: [mailboxParam],
        responses: {
          200: {
            description: 'Daftar email',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                    emails: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/EmailSummary' },
                    },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
    },
    '/api/v1/mailbox/{address}/emails/{id}': {
      get: {
        summary: 'Ambil satu email (v1)',
        security: [{ mailboxToken: [] }],
        parameters: [mailboxParam, emailIdParam],
        responses: {
          200: {
            description: 'Detail email',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                    email: { $ref: '#/components/schemas/Email' },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
      delete: {
        summary: 'Hapus satu email (v1)',
        security: [{ mailboxToken: [] }],
        parameters: [mailboxParam, emailIdParam],
        responses: {
          200: {
            description: 'Email dihapus',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
    },
    '/api/v2/auth/token': {
      post: {
        summary: 'Tukar kredensial mailbox dengan access token',
        description: 'Hanya untuk mailbox yang sudah di-claim. Token berlaku 24 jam.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['address', 'password'],
                properties: {
                  address: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 1, maxLength: 256 },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Token diterbitkan',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                    mailbox: {
                      type: 'object',
                      properties: {
                        address: { type: 'string', format: 'email' },
                        accountExpiresAt: {
                          type: 'string',
                          format: 'date-time',
                          nullable: true,
                        },
                      },
                    },
                    accessToken: { type: 'string' },
                    tokenType: { type: 'string', const: 'Bearer' },
                    expiresIn: { type: 'integer', example: 86400 },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
    },
    '/api/v2/mailboxes/batch': {
      post: {
        summary: 'Buat mailbox massal (admin)',
        security: [{ adminToken: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['count'],
                properties: {
                  count: { type: 'integer', minimum: 1, maximum: 100 },
                  domain: { type: 'string', example: 'zxylne.my.id' },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Mailbox massal dibuat',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                    batch: {
                      type: 'object',
                      properties: {
                        id: { type: 'string', format: 'uuid' },
                        count: { type: 'integer' },
                        createdAt: { type: 'string', format: 'date-time' },
                      },
                    },
                    mailboxes: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          address: { type: 'string', format: 'email' },
                          password: { type: 'string' },
                          accessToken: { type: 'string' },
                          tokenType: { type: 'string', const: 'Bearer' },
                          tokenExpiresIn: { type: 'integer', example: 86400 },
                          accountExpiresAt: {
                            type: 'string',
                            format: 'date-time',
                            nullable: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
    },
    '/api/v2/mailboxes/{address}/emails': {
      get: {
        summary: 'Daftar email (v2)',
        security: [{ mailboxToken: [] }],
        parameters: [mailboxParam],
        responses: {
          200: {
            description: 'Daftar email',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                    emails: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/EmailSummary' },
                    },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
    },
    '/api/v2/mailboxes/{address}/emails/{id}': {
      get: {
        summary: 'Ambil satu email (v2)',
        security: [{ mailboxToken: [] }],
        parameters: [mailboxParam, emailIdParam],
        responses: {
          200: {
            description: 'Detail email',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                    email: { $ref: '#/components/schemas/Email' },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
      delete: {
        summary: 'Hapus satu email (v2)',
        security: [{ mailboxToken: [] }],
        parameters: [mailboxParam, emailIdParam],
        responses: {
          200: {
            description: 'Email dihapus',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', const: true },
                  },
                },
              },
            },
          },
          ...errors,
        },
      },
    },
  },
}

export const GET: APIRoute = () =>
  new Response(JSON.stringify(spec, null, 2), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  })
