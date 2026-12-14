/** Build the OpenAPI 3.0.3 specification dynamically for the active server host. */
export const buildOpenApiSpec = (currentServerUrl: string) => ({
  openapi: '3.0.3',
  info: {
    title: 'Expensify — Smart Expense Tracker API',
    version: '2.0.0',
    description:
      'REST API for the Expensify personal finance platform (Authentication, First-Time Onboarding, Accounts, Expenses, Budgets, Goals, Loans, Investments, Recurring Payments, Income, Tasks, Dashboard Analytics, and Live Exchange Rates).',
  },
  servers: [
    { url: currentServerUrl, description: 'Current Active Server' },
    { url: 'https://smart-tracking-omega.vercel.app', description: 'Production (Vercel)' },
    { url: 'http://localhost:5000', description: 'Local Development' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    { name: 'Health' },
    { name: 'Auth' },
    { name: 'Onboarding' },
    { name: 'Dashboard' },
    { name: 'Expenses' },
    { name: 'Accounts' },
    { name: 'Budgets' },
    { name: 'Goals' },
    { name: 'Loans' },
    { name: 'Investments' },
    { name: 'Recurring Payments' },
    { name: 'Income' },
    { name: 'Tasks' },
    { name: 'External' },
  ],
  paths: {
    '/': {
      get: {
        tags: ['Health'],
        security: [],
        summary: 'API health check',
        responses: { '200': { description: 'Service status message' } },
      },
    },
    '/api/auth/google': {
      post: {
        tags: ['Auth'],
        security: [],
        summary: 'Login or register with Google OAuth 2.0 credential or auth code',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  credential: { type: 'string' },
                  code: { type: 'string' },
                  redirectUri: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'JWT token and user profile' }, '401': { description: 'Authentication failed' } },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        security: [],
        summary: 'Register a new account with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password', 'name'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '201': { description: 'User created with JWT token' }, '400': { description: 'Validation error' } },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        security: [],
        summary: 'Authenticate with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'JWT token and user profile' }, '401': { description: 'Invalid credentials' } },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get currently authenticated user profile',
        responses: { '200': { description: 'Authenticated user object' }, '401': { description: 'Unauthorized' } },
      },
    },
    '/api/onboarding/complete': {
      post: {
        tags: ['Onboarding'],
        summary: 'Save first-time onboarding accounts, incomes, budgets, bills, and goals atomically',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  skip: { type: 'boolean' },
                  accounts: { type: 'array', items: { type: 'object' } },
                  incomes: { type: 'array', items: { type: 'object' } },
                  budgets: { type: 'array', items: { type: 'object' } },
                  expenses: { type: 'array', items: { type: 'object' } },
                  recurring: { type: 'array', items: { type: 'object' } },
                  goals: { type: 'array', items: { type: 'object' } },
                  loans: { type: 'array', items: { type: 'object' } },
                  investments: { type: 'array', items: { type: 'object' } },
                },
              },
            },
          },
        },
        responses: { '200': { description: 'Onboarding saved and completed' } },
      },
    },
    '/api/dashboard/summary': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get aggregated net worth, spending summary, and cashflow metrics',
        responses: { '200': { description: 'Dashboard summary payload' } },
      },
    },
    '/api/expenses': {
      get: {
        tags: ['Expenses'],
        summary: 'List all expenses for the authenticated user',
        responses: { '200': { description: 'Array of expense records' } },
      },
      post: {
        tags: ['Expenses'],
        summary: 'Create a new expense',
        responses: { '201': { description: 'Created expense' } },
      },
    },
    '/api/expenses/{id}': {
      patch: {
        tags: ['Expenses'],
        summary: 'Update an existing expense',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Updated expense' } },
      },
      delete: {
        tags: ['Expenses'],
        summary: 'Delete an expense',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Expense deleted' } },
      },
    },
    '/api/accounts': {
      get: {
        tags: ['Accounts'],
        summary: 'List all bank and cash accounts',
        responses: { '200': { description: 'Array of accounts' } },
      },
      post: {
        tags: ['Accounts'],
        summary: 'Create a bank or cash account',
        responses: { '201': { description: 'Created account' } },
      },
    },
    '/api/accounts/{id}': {
      delete: {
        tags: ['Accounts'],
        summary: 'Delete an account',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Account deleted' } },
      },
    },
    '/api/budgets': {
      get: {
        tags: ['Budgets'],
        summary: 'List category monthly budgets',
        responses: { '200': { description: 'Array of budgets' } },
      },
      post: {
        tags: ['Budgets'],
        summary: 'Create or update a category budget',
        responses: { '200': { description: 'Saved budget' } },
      },
      delete: {
        tags: ['Budgets'],
        summary: 'Delete a category budget',
        responses: { '200': { description: 'Budget deleted' } },
      },
    },
    '/api/budgets/bulk': {
      post: {
        tags: ['Budgets'],
        summary: 'Bulk upsert multiple category budgets',
        responses: { '200': { description: 'Budgets saved' } },
      },
    },
    '/api/goals': {
      get: {
        tags: ['Goals'],
        summary: 'List all savings goals',
        responses: { '200': { description: 'Array of goals' } },
      },
      post: {
        tags: ['Goals'],
        summary: 'Create a new savings goal',
        responses: { '201': { description: 'Created goal' } },
      },
    },
    '/api/goals/transfer': {
      post: {
        tags: ['Goals'],
        summary: 'Atomically transfer funds from an account into a savings goal ($transaction)',
        responses: { '200': { description: 'Transfer completed' } },
      },
    },
    '/api/goals/{id}': {
      put: {
        tags: ['Goals'],
        summary: 'Update a savings goal',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Updated goal' } },
      },
      delete: {
        tags: ['Goals'],
        summary: 'Delete a savings goal',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Goal deleted' } },
      },
    },
    '/api/loans': {
      get: {
        tags: ['Loans'],
        summary: 'List all tracked loans',
        responses: { '200': { description: 'Array of loans' } },
      },
      post: {
        tags: ['Loans'],
        summary: 'Add a loan entry',
        responses: { '201': { description: 'Created loan' } },
      },
    },
    '/api/loans/{id}': {
      delete: {
        tags: ['Loans'],
        summary: 'Delete a loan entry',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Loan deleted' } },
      },
    },
    '/api/investments': {
      get: {
        tags: ['Investments'],
        summary: 'List all investment holdings',
        responses: { '200': { description: 'Array of investments' } },
      },
      post: {
        tags: ['Investments'],
        summary: 'Add an investment entry',
        responses: { '201': { description: 'Created investment' } },
      },
    },
    '/api/investments/{id}': {
      delete: {
        tags: ['Investments'],
        summary: 'Delete an investment entry',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Investment deleted' } },
      },
    },
    '/api/recurring': {
      get: {
        tags: ['Recurring Payments'],
        summary: 'List recurring subscriptions and bills',
        responses: { '200': { description: 'Array of recurring payments' } },
      },
      post: {
        tags: ['Recurring Payments'],
        summary: 'Create a recurring payment',
        responses: { '201': { description: 'Created recurring payment' } },
      },
    },
    '/api/recurring/{id}': {
      put: {
        tags: ['Recurring Payments'],
        summary: 'Update a recurring payment',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Updated recurring payment' } },
      },
      delete: {
        tags: ['Recurring Payments'],
        summary: 'Delete a recurring payment',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Recurring payment deleted' } },
      },
    },
    '/api/recurring/{id}/acknowledge': {
      post: {
        tags: ['Recurring Payments'],
        summary: 'Acknowledge a due recurring payment for the current month',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Payment acknowledged' } },
      },
    },
    '/api/income': {
      get: {
        tags: ['Income'],
        summary: 'List all income entries',
        responses: { '200': { description: 'Array of incomes' } },
      },
      post: {
        tags: ['Income'],
        summary: 'Add an income source',
        responses: { '201': { description: 'Created income' } },
      },
    },
    '/api/income/{id}': {
      put: {
        tags: ['Income'],
        summary: 'Update an income source',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Updated income' } },
      },
      delete: {
        tags: ['Income'],
        summary: 'Delete an income source',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Income deleted' } },
      },
    },
    '/api/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'List goal checklist tasks (optionally filtered by goalId)',
        parameters: [{ name: 'goalId', in: 'query', required: false, schema: { type: 'string' } }],
        responses: { '200': { description: 'Array of tasks' } },
      },
      post: {
        tags: ['Tasks'],
        summary: 'Create a new task',
        responses: { '201': { description: 'Created task' } },
      },
    },
    '/api/tasks/{id}': {
      put: {
        tags: ['Tasks'],
        summary: 'Toggle or update a task',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Updated task' } },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete a task',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': { description: 'Task deleted' } },
      },
    },
    '/api/external/exchange-rates': {
      get: {
        tags: ['External'],
        security: [],
        summary: 'Fetch cached INR foreign exchange rates (public)',
        responses: { '200': { description: 'Exchange rates payload' } },
      },
    },
  },
});

/** Render serverless-safe Swagger UI HTML pointing to /api-docs.json. */
export const renderSwaggerHtml = (specPath = '/api-docs.json') => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Expensify API Docs</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  <style>
    body { margin: 0; background: #f8fafc; font-family: system-ui, -apple-system, sans-serif; }
    .topbar { display: none; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: ${JSON.stringify(specPath)},
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [SwaggerUIBundle.presets.apis],
        layout: 'BaseLayout'
      });
    };
  </script>
</body>
</html>`;
