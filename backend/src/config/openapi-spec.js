/** OpenAPI 3.0 — kept in sync with route handlers under src/routes/ */

const jsonError = { "application/json": { schema: { $ref: "#/components/schemas/Error" } } };

const E = {
  400: { description: "Bad request / validation error", content: jsonError },
  401: { description: "Authentication required or invalid token", content: jsonError },
  403: { description: "Forbidden — insufficient role or unverified email", content: jsonError },
  404: { description: "Resource not found", content: jsonError },
  409: { description: "Conflict — duplicate resource", content: jsonError },
  500: { description: "Internal server error", content: jsonError },
};

const secured = { security: [{ bearerAuth: [] }] };
const authErrors = { 401: E[401], 403: E[403] };
const crudErrors = { ...authErrors, 400: E[400], 404: E[404] };

module.exports = {
  openapi: "3.0.0",
  info: {
    title: "FSM - Fire Extinguisher Management API",
    version: "1.0.0",
    description:
      "RESTful API for TZW LTD Fire Extinguisher Management System. Use **Authorize** with a JWT from `POST /api/auth/login` before protected routes.",
  },
  servers: [{ url: "http://localhost:3001", description: "Development" }],
  tags: [
    { name: "Health", description: "Service health" },
    { name: "Auth", description: "Registration, login, email verification, password reset" },
    { name: "Users", description: "Profile and user management" },
    { name: "Extinguishers", description: "Fire extinguisher CRUD" },
    { name: "Inspections", description: "Inspection scheduling" },
    { name: "Maintenance", description: "Maintenance logging" },
    { name: "Reports", description: "Analytics and export" },
    { name: "Notifications", description: "In-app notifications" },
    { name: "Activity", description: "Audit / activity log" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Error: {
        type: "object",
        required: ["message"],
        properties: { message: { type: "string", example: "Fire extinguisher not found." } },
      },
      Message: {
        type: "object",
        properties: { message: { type: "string" } },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          firstName: { type: "string" },
          lastName: { type: "string" },
          name: { type: "string" },
          email: { type: "string", format: "email" },
          role: { type: "string", enum: ["admin", "inspector", "user"] },
          emailVerified: { type: "boolean" },
        },
      },
      LoginResponse: {
        type: "object",
        properties: {
          token: { type: "string" },
          user: { $ref: "#/components/schemas/User" },
        },
      },
      Extinguisher: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          serialNumber: { type: "string" },
          location: { type: "string" },
          type: { type: "string", enum: ["Water", "CO2", "Foam", "Dry Chemical"] },
          size: { type: "string", enum: ["1.5 lb", "5 lb", "9 lb", "12 lb"] },
          installationDate: { type: "string", format: "date" },
          expiryDate: { type: "string", format: "date" },
          status: {
            type: "string",
            enum: ["Active", "Pending Inspection", "Under Maintenance", "Expired", "Decommissioned"],
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      Inspection: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          extinguisherId: { type: "string", format: "uuid" },
          serialNumber: { type: "string" },
          location: { type: "string" },
          scheduledDate: { type: "string", format: "date" },
          scheduledTime: { type: "string" },
          status: { type: "string" },
          resultNotes: { type: "string", nullable: true },
          completedAt: { type: "string", format: "date-time", nullable: true },
        },
      },
      Notification: {
        type: "object",
        properties: {
          id: { type: "string", format: "uuid" },
          title: { type: "string" },
          message: { type: "string" },
          type: { type: "string" },
          read: { type: "boolean" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      ActivityLog: {
        type: "object",
        properties: {
          id: { type: "string" },
          userName: { type: "string" },
          userRole: { type: "string" },
          category: { type: "string" },
          action: { type: "string" },
          message: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        responses: {
          200: {
            description: "Service is running",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    service: { type: "string" },
                    timestamp: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["firstName", "lastName", "email", "password"],
                properties: {
                  firstName: { type: "string" },
                  lastName: { type: "string" },
                  email: { type: "string", format: "email" },
                  password: { type: "string", minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Registered — verify email with OTP",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { message: { type: "string" }, email: { type: "string", format: "email" } },
                },
              },
            },
          },
          400: E[400],
          409: E[409],
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "JWT token and user profile",
            content: { "application/json": { schema: { $ref: "#/components/schemas/LoginResponse" } } },
          },
          400: E[400],
          401: E[401],
          403: { description: "Email not verified", content: jsonError },
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Logout (optional Bearer token for audit log)",
        responses: {
          200: { description: "Logged out", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
        },
      },
    },
    "/api/auth/verify-email": {
      post: {
        tags: ["Auth"],
        summary: "Verify email with OTP",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "otp"],
                properties: {
                  email: { type: "string", format: "email" },
                  otp: { type: "string", minLength: 6, maxLength: 6 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Verified — returns token", content: { "application/json": { schema: { $ref: "#/components/schemas/LoginResponse" } } } },
          400: E[400],
        },
      },
    },
    "/api/auth/resend-otp": {
      post: {
        tags: ["Auth"],
        summary: "Resend verification OTP",
        requestBody: {
          content: {
            "application/json": {
              schema: { type: "object", required: ["email"], properties: { email: { type: "string", format: "email" } } },
            },
          },
        },
        responses: {
          200: { description: "Sent if email exists", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
          400: E[400],
        },
      },
    },
    "/api/auth/forgot-password": {
      post: {
        tags: ["Auth"],
        summary: "Request password reset email",
        requestBody: {
          content: {
            "application/json": {
              schema: { type: "object", required: ["email"], properties: { email: { type: "string", format: "email" } } },
            },
          },
        },
        responses: {
          200: { description: "Reset email sent if account exists", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
          400: E[400],
          503: { description: "SMTP unavailable", content: jsonError },
        },
      },
    },
    "/api/auth/reset-password": {
      post: {
        tags: ["Auth"],
        summary: "Reset password with token",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["token", "password"],
                properties: {
                  token: { type: "string" },
                  password: { type: "string", minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Password updated", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
          400: E[400],
        },
      },
    },
    "/api/users/profile": {
      get: {
        tags: ["Users"],
        summary: "Get current user profile",
        ...secured,
        responses: { 200: { description: "Profile", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } }, ...authErrors },
      },
      patch: {
        tags: ["Users"],
        summary: "Update profile",
        ...secured,
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { firstName: { type: "string" }, lastName: { type: "string" }, email: { type: "string", format: "email" } },
              },
            },
          },
        },
        responses: {
          200: { description: "Updated profile", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          400: E[400],
          401: E[401],
          409: E[409],
        },
      },
    },
    "/api/users/change-password": {
      post: {
        tags: ["Users"],
        summary: "Change password",
        ...secured,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["currentPassword", "newPassword"],
                properties: {
                  currentPassword: { type: "string" },
                  newPassword: { type: "string", minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Password changed", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
          400: E[400],
          401: E[401],
        },
      },
    },
    "/api/users": {
      get: {
        tags: ["Users"],
        summary: "List all users (admin)",
        ...secured,
        responses: {
          200: { description: "User list", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/User" } } } } },
          401: E[401],
          403: E[403],
        },
      },
    },
    "/api/users/{id}": {
      delete: {
        tags: ["Users"],
        summary: "Delete user (admin)",
        ...secured,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          200: { description: "User deleted", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
          400: E[400],
          401: E[401],
          403: E[403],
          404: E[404],
        },
      },
    },
    "/api/users/{id}/role": {
      patch: {
        tags: ["Users"],
        summary: "Update user role (admin)",
        ...secured,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["role"],
                properties: { role: { type: "string", enum: ["admin", "inspector", "user"] } },
              },
            },
          },
        },
        responses: {
          200: { description: "Role updated", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
          400: E[400],
          401: E[401],
          403: E[403],
          404: E[404],
        },
      },
    },
    "/api/extinguishers": {
      get: {
        tags: ["Extinguishers"],
        summary: "List extinguishers",
        ...secured,
        parameters: [
          { name: "status", in: "query", schema: { type: "string" } },
          { name: "search", in: "query", schema: { type: "string" } },
        ],
        responses: {
          200: {
            description: "List of extinguishers",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Extinguisher" } } } },
          },
          401: E[401],
        },
      },
      post: {
        tags: ["Extinguishers"],
        summary: "Register extinguisher (admin, inspector)",
        ...secured,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["serialNumber", "location", "type", "size", "installationDate", "expiryDate"],
                properties: {
                  serialNumber: { type: "string" },
                  location: { type: "string" },
                  type: { type: "string" },
                  size: { type: "string" },
                  installationDate: { type: "string", format: "date" },
                  expiryDate: { type: "string", format: "date" },
                  status: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Created", content: { "application/json": { schema: { $ref: "#/components/schemas/Extinguisher" } } } },
          400: E[400],
          401: E[401],
          403: E[403],
          409: E[409],
        },
      },
    },
    "/api/extinguishers/{id}": {
      get: {
        tags: ["Extinguishers"],
        summary: "Get extinguisher by ID",
        ...secured,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          200: { description: "Extinguisher details", content: { "application/json": { schema: { $ref: "#/components/schemas/Extinguisher" } } } },
          ...crudErrors,
        },
      },
      put: {
        tags: ["Extinguishers"],
        summary: "Update extinguisher (admin, inspector)",
        ...secured,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          content: { "application/json": { schema: { $ref: "#/components/schemas/Extinguisher" } } },
        },
        responses: {
          200: { description: "Updated", content: { "application/json": { schema: { $ref: "#/components/schemas/Extinguisher" } } } },
          ...crudErrors,
        },
      },
      delete: {
        tags: ["Extinguishers"],
        summary: "Delete extinguisher (admin)",
        ...secured,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          200: { description: "Deleted", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
          ...crudErrors,
        },
      },
    },
    "/api/inspections": {
      get: {
        tags: ["Inspections"],
        summary: "List inspections",
        ...secured,
        parameters: [{ name: "status", in: "query", schema: { type: "string" } }],
        responses: {
          200: { description: "List", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Inspection" } } } } },
          401: E[401],
        },
      },
      post: {
        tags: ["Inspections"],
        summary: "Schedule inspection",
        ...secured,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["extinguisherId", "scheduledDate", "scheduledTime"],
                properties: {
                  extinguisherId: { type: "string", format: "uuid" },
                  scheduledDate: { type: "string", format: "date" },
                  scheduledTime: { type: "string", example: "09:00" },
                  inspectorId: { type: "string", format: "uuid" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Scheduled", content: { "application/json": { schema: { $ref: "#/components/schemas/Inspection" } } } },
          400: E[400],
          401: E[401],
          404: E[404],
        },
      },
    },
    "/api/inspections/{id}": {
      delete: {
        tags: ["Inspections"],
        summary: "Cancel inspection (admin, inspector)",
        ...secured,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          200: { description: "Cancelled", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
          ...crudErrors,
        },
      },
    },
    "/api/inspections/{id}/complete": {
      patch: {
        tags: ["Inspections"],
        summary: "Complete inspection (admin, inspector)",
        ...secured,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          content: {
            "application/json": {
              schema: { type: "object", properties: { resultNotes: { type: "string" } } },
            },
          },
        },
        responses: {
          200: { description: "Completed", content: { "application/json": { schema: { $ref: "#/components/schemas/Inspection" } } } },
          ...crudErrors,
        },
      },
    },
    "/api/maintenance": {
      get: {
        tags: ["Maintenance"],
        summary: "List maintenance logs (admin, inspector)",
        ...secured,
        parameters: [{ name: "extinguisherId", in: "query", schema: { type: "string", format: "uuid" } }],
        responses: {
          200: { description: "List" },
          401: E[401],
          403: E[403],
        },
      },
      post: {
        tags: ["Maintenance"],
        summary: "Log maintenance (admin, inspector)",
        ...secured,
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["extinguisherId", "actionTaken", "maintenanceDate"],
                properties: {
                  extinguisherId: { type: "string", format: "uuid" },
                  actionTaken: { type: "string" },
                  maintenanceDate: { type: "string", format: "date" },
                  issuesIdentified: { type: "string" },
                  notes: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Created" },
          400: E[400],
          401: E[401],
          403: E[403],
          404: E[404],
        },
      },
    },
    "/api/reports/dashboard": {
      get: {
        tags: ["Reports"],
        summary: "Dashboard stats",
        ...secured,
        responses: { 200: { description: "Aggregated stats" }, 401: E[401] },
      },
    },
    "/api/reports/inventory": {
      get: {
        tags: ["Reports"],
        summary: "Inventory report (admin, inspector)",
        ...secured,
        parameters: [
          { name: "period", in: "query", schema: { type: "string", enum: ["daily", "monthly", "yearly"] } },
        ],
        responses: { 200: { description: "Report" }, 401: E[401], 403: E[403] },
      },
    },
    "/api/reports/inspections": {
      get: {
        tags: ["Reports"],
        summary: "Inspection report (admin, inspector)",
        ...secured,
        responses: { 200: { description: "Report" }, 401: E[401], 403: E[403] },
      },
    },
    "/api/reports/compliance": {
      get: {
        tags: ["Reports"],
        summary: "Compliance report (admin, inspector)",
        ...secured,
        responses: {
          200: { description: "Expired extinguishers only (expiredCount + expired list)" },
          401: E[401],
          403: E[403],
        },
      },
    },
    "/api/reports/maintenance": {
      get: {
        tags: ["Reports"],
        summary: "Maintenance report (admin, inspector)",
        ...secured,
        responses: { 200: { description: "Report" }, 401: E[401], 403: E[403] },
      },
    },
    "/api/reports/export/{type}/{format}": {
      get: {
        tags: ["Reports"],
        summary: "Export report as CSV or PDF (admin, inspector)",
        ...secured,
        parameters: [
          { name: "type", in: "path", required: true, schema: { type: "string", enum: ["inventory", "inspections", "compliance", "maintenance"] } },
          { name: "format", in: "path", required: true, schema: { type: "string", enum: ["csv", "pdf"] } },
        ],
        responses: {
          200: { description: "File download" },
          400: E[400],
          401: E[401],
          403: E[403],
        },
      },
    },
    "/api/notifications": {
      get: {
        tags: ["Notifications"],
        summary: "Get user notifications",
        ...secured,
        responses: {
          200: {
            description: "Notifications",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Notification" } } } },
          },
          401: E[401],
        },
      },
    },
    "/api/notifications/unread-count": {
      get: {
        tags: ["Notifications"],
        summary: "Unread notification count",
        ...secured,
        responses: {
          200: {
            description: "Count",
            content: {
              "application/json": {
                schema: { type: "object", properties: { count: { type: "integer" } } },
              },
            },
          },
          401: E[401],
        },
      },
    },
    "/api/notifications/{id}/read": {
      patch: {
        tags: ["Notifications"],
        summary: "Mark notification as read",
        ...secured,
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: {
          200: { description: "Updated", content: { "application/json": { schema: { $ref: "#/components/schemas/Notification" } } } },
          400: E[400],
          401: E[401],
          404: E[404],
        },
      },
    },
    "/api/notifications/read-all": {
      patch: {
        tags: ["Notifications"],
        summary: "Mark all notifications as read",
        ...secured,
        responses: {
          200: { description: "Updated", content: { "application/json": { schema: { $ref: "#/components/schemas/Message" } } } },
          401: E[401],
        },
      },
    },
    "/api/activity": {
      get: {
        tags: ["Activity"],
        summary: "List activity log entries",
        ...secured,
        parameters: [
          { name: "limit", in: "query", schema: { type: "integer", default: 100, maximum: 500 } },
          { name: "category", in: "query", schema: { type: "string" } },
        ],
        responses: {
          200: {
            description: "Activity entries",
            content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/ActivityLog" } } } },
          },
          401: E[401],
        },
      },
    },
    "/api/activity/export": {
      get: {
        tags: ["Activity"],
        summary: "Export activity log as text (admin, inspector)",
        ...secured,
        responses: {
          200: { description: "Plain text file" },
          401: E[401],
          403: E[403],
        },
      },
    },
    "/api/activity/file": {
      get: {
        tags: ["Activity"],
        summary: "Download on-disk activity log file (admin)",
        ...secured,
        responses: {
          200: { description: "Plain text log file" },
          401: E[401],
          403: E[403],
          404: E[404],
        },
      },
    },
  },
};
