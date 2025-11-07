# Dubuddy: Auto-Generated CRUD + RBAC Platform

A mini internal developer platform that allows users to define data models from a web UI. The system automatically generates CRUD APIs, an Admin Interface, and enforces Role-Based Access Control (RBAC). When a model is published, its definition is written to a file in the project, enabling persistence, versioning, and dynamic route registration.

## 📋 Table of Contents
- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Quick Start](#quick-start)
- [Usage Guide](#usage-guide)
- [Architecture](#architecture)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Assignment Compliance](#assignment-compliance)

---

## Overview

**Dubuddy** solves the problem of repetitive CRUD API development by providing a low-code platform where:
- **Admin users** define new models via a web UI (e.g., "Product", "Employee", "Student")
- **On publish**, the server automatically:
  - Writes the model definition to `backend/models/<ModelName>.json`
  - Generates 5 REST API endpoints (POST, GET, GET/:id, PUT/:id, DELETE/:id)
  - Creates a database table
  - Updates the Admin UI to allow data management
  - Enforces RBAC for all operations

---

## Features

### ✅ Core Features
- **Model Definition via UI**: Form-based model editor with fields, types, and RBAC configuration
- **File-Based Persistence**: Models saved as JSON files for version control and portability
- **Dynamic CRUD Generation**: Automatic REST API endpoint creation without code changes
- **Admin Interface**: Generic UI for listing models, viewing records, and performing CRUD operations
- **Role-Based Access Control**: Three roles (Admin, Manager, Viewer) with per-model permissions
- **Ownership Rules**: Records can be owned by users; only owners or Admins can modify them
- **JWT Authentication**: Secure token-based authentication

### 🎁 Bonus Features
- **Versioning**: Model version tracking
- **Audit Logs**: Automatic `createdAt` and `updatedAt` timestamps
- **Hot Reload**: Routes registered dynamically without server restart

---

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Language**: TypeScript 5.4
- **Framework**: Express 4.19
- **Database**: LowDB (JSON file-based storage)
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Zod
- **Testing**: Jest + Supertest

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **HTTP Client**: Axios

---

## Quick Start

### Prerequisites
- Node.js 18+ and npm

### Installation & Running

**Backend (Terminal 1):**
```powershell
cd backend
npm install
npm run dev
```
Server runs at **http://localhost:4000**

**Frontend (Terminal 2):**
```powershell
cd frontend
npm install
npm run dev
```
UI runs at **http://localhost:5173**

**Running Tests:**
```powershell
cd backend
npm test
```

---

## Usage Guide

### 1. Login
1. Open http://localhost:5173
2. Use the Login panel:
   - **User ID**: Any value (e.g., `1`)
   - **Role**: Admin, Manager, or Viewer
3. Click "Login" to receive a JWT token

### 2. Create & Publish a Model

#### Step-by-step:
1. Fill the **New Model** form:
   - **Model Name**: e.g., `Employee`
   - **Table Name**: Optional (auto-pluralizes if blank)
   - **Owner Field**: Optional (e.g., `ownerId` for ownership rules)

2. **Add Fields**: Click "+ Field" to add fields with:
   - **Name**: Field name
   - **Type**: string, number, boolean, date, json
   - **Required**: Checkbox
   - **Unique**: Checkbox

3. **Configure RBAC**: Check permissions for each role:
   - **Admin**: Typically `all`
   - **Manager**: e.g., `create`, `read`, `update`
   - **Viewer**: e.g., `read`

4. Click **Publish**

#### What Happens:
- Backend validates the model with Zod schema
- Writes `backend/models/<ModelName>.json`
- Creates a database table
- Registers 5 CRUD endpoints at `/api/<tableName>`
- Updates the UI to show the new model

### 3. Manage Records
1. Select a model from the sidebar
2. View records in the table
3. Use the form to **Create** new records
4. Click **Edit** to modify existing records
5. Click **Delete** to remove records (subject to RBAC)

### 4. RBAC Enforcement
- **Admin**: Full access (create, read, update, delete)
- **Manager**: Can create, read, and update (no delete)
- **Viewer**: Can only read
- **Ownership**: If `ownerField` is set, only the owner or Admin can update/delete

---

## Architecture

### Backend Structure
```
backend/src/
├── index.ts            # Express server entry point
├── auth.ts             # JWT authentication middleware
├── rbac.ts             # RBAC permission enforcement
├── db.ts               # Database operations (LowDB)
├── modelRegistry.ts    # Model lifecycle management
├── dynamicCrud.ts      # Dynamic CRUD route generator
├── types.ts            # TypeScript type definitions
└── routes/
    ├── admin.ts        # Model publishing endpoints
    └── auth.ts         # Login endpoint
```

### Frontend Structure
```
frontend/src/
├── App.tsx             # Main application layout
├── api.ts              # Axios HTTP client
└── components/
    ├── Login.tsx           # Authentication UI
    ├── ModelEditor.tsx     # Model definition form
    ├── ModelList.tsx       # Model selector sidebar
    ├── RecordTable.tsx     # Data grid with CRUD actions
    └── RecordForm.tsx      # Dynamic form generator
```

### Key Design Patterns
- **Model Registry Pattern**: Centralized model lifecycle management
- **Middleware Chain**: Auth → Permission Check → Ownership Validation
- **Dynamic Route Generation**: Express routers created on-the-fly
- **Type-Safe**: Full TypeScript coverage for compile-time safety

---

## API Documentation

### Authentication
**Login**
```http
POST /auth/login
Content-Type: application/json

{
  "userId": "1",
  "role": "Admin"
}
```
**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### Admin Endpoints
**List Models**
```http
GET /admin/models
```

**Get Single Model**
```http
GET /admin/models/:name
```

**Publish Model**
```http
POST /admin/models
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Product",
  "fields": [
    { "name": "name", "type": "string", "required": true },
    { "name": "price", "type": "number" }
  ],
  "ownerField": "ownerId",
  "rbac": {
    "Admin": ["all"],
    "Manager": ["create", "read", "update"],
    "Viewer": ["read"]
  }
}
```

### Dynamic CRUD Endpoints
Once a model is published, these endpoints are automatically available:

**Create Record**
```http
POST /api/<tableName>
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Laptop",
  "price": 999
}
```

**List Records**
```http
GET /api/<tableName>
Authorization: Bearer <token>  (optional for read)
```

**Get Single Record**
```http
GET /api/<tableName>/:id
Authorization: Bearer <token>  (optional for read)
```

**Update Record**
```http
PUT /api/<tableName>/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 1099
}
```

**Delete Record**
```http
DELETE /api/<tableName>/:id
Authorization: Bearer <token>
```

### Model File Format
Models are stored in `backend/models/<ModelName>.json`:
```json
{
  "name": "Employee",
  "tableName": "employees",
  "fields": [
    { "name": "fullName", "type": "string", "required": true },
    { "name": "department", "type": "string" },
    { "name": "salary", "type": "number" },
    { "name": "isActive", "type": "boolean", "default": true }
  ],
  "ownerField": "ownerId",
  "rbac": {
    "Admin": ["all"],
    "Manager": ["create", "read", "update"],
    "Viewer": ["read"]
  },
  "version": 1
}
```

---

## Testing

### Running Tests
```powershell
cd backend
npm test
```

### Test Coverage
- ✅ JWT token generation
- ✅ Model listing endpoint
- ✅ Dynamic CRUD operations
- ✅ RBAC enforcement (Admin can create, Viewer can read)
- ✅ Permission validation

### Example Test
```typescript
it('creates and reads Product with RBAC', async () => {
  // Admin creates (has 'create' permission)
  const create = await request(app)
    .post('/api/products')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Test', price: 10 });
  expect(create.status).toBe(201);

  // Viewer reads (has 'read' permission)
  const list = await request(app)
    .get('/api/products')
    .set('Authorization', `Bearer ${viewerToken}`);
  expect(list.status).toBe(200);
});
```

---

## Project Structure

```
Dubuddy/
├── backend/
│   ├── src/
│   │   ├── auth.ts
│   │   ├── rbac.ts
│   │   ├── db.ts
│   │   ├── modelRegistry.ts
│   │   ├── dynamicCrud.ts
│   │   ├── types.ts
│   │   ├── config.ts
│   │   ├── index.ts
│   │   └── routes/
│   │       ├── admin.ts
│   │       └── auth.ts
│   ├── models/
│   │   └── Product.json          # Sample model
│   ├── tests/
│   │   └── api.test.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── jest.config.js
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.tsx
│   │   │   ├── ModelEditor.tsx
│   │   │   ├── ModelList.tsx
│   │   │   ├── RecordTable.tsx
│   │   │   └── RecordForm.tsx
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   └── main.tsx
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── README.md                      # This file
```

---

## Assignment Compliance

### ✅ Requirements Met

#### 1️⃣ Model Definition via UI
- ✅ Form-based model editor
- ✅ Model name, table name, owner field inputs
- ✅ Field configuration: name, type, required, unique
- ✅ RBAC permissions per role (Admin, Manager, Viewer)

**Location:** `frontend/src/components/ModelEditor.tsx`

#### 2️⃣ File-Based Model Persistence
- ✅ Models saved to `backend/models/<ModelName>.json`
- ✅ Loaded on server startup
- ✅ Acts as source of truth
- ✅ Sample model included (`Product.json`)

**Location:** `backend/src/modelRegistry.ts`

#### 3️⃣ Dynamic CRUD API Generation
- ✅ POST `/api/<model>` - Create with auto-inject owner
- ✅ GET `/api/<model>` - List all records
- ✅ GET `/api/<model>/:id` - Get single record
- ✅ PUT `/api/<model>/:id` - Update with ownership check
- ✅ DELETE `/api/<model>/:id` - Delete with ownership check
- ✅ RBAC enforced on all endpoints
- ✅ Ownership rules (only owner or Admin can modify)

**Location:** `backend/src/dynamicCrud.ts`

#### 4️⃣ Admin Interface
- ✅ Lists all models
- ✅ Shows records for selected model
- ✅ Provides Add/Edit/Delete forms (dynamically generated)
- ✅ Publish button triggers file-write and CRUD registration

**Location:** `frontend/src/components/`

#### 5️⃣ RBAC
- ✅ Three roles: Admin, Manager, Viewer
- ✅ Permissions configured per model
- ✅ Middleware enforces permissions on all CRUD operations
- ✅ JWT-based authentication

**Location:** `backend/src/rbac.ts`, `backend/src/auth.ts`

### 🎁 Bonus Features Implemented
- ✅ **Versioning**: `version` field in model definitions
- ✅ **Audit Logs**: Automatic `createdAt` and `updatedAt` timestamps
- ✅ **Hot Reload**: Routes registered without server restart

---

## How It Works

### 1. Model Publication Flow
```
User fills form → Click "Publish"
    ↓
Frontend POSTs to /admin/models
    ↓
Backend validates with Zod schema
    ↓
Write JSON file to models/<Model>.json
    ↓
Create database table
    ↓
Register 5 CRUD routes at /api/<table>
    ↓
Frontend refreshes and shows new model
```

### 2. CRUD Request Flow
```
HTTP Request → Auth Middleware (validate JWT)
    ↓
Permission Middleware (check RBAC)
    ↓
Ownership Middleware (validate owner)
    ↓
Database Operation (LowDB)
    ↓
Response
```

### 3. Dynamic Route Registration
When a model is published, the `ModelRegistry` class:
1. Validates the model schema
2. Writes the JSON file
3. Creates a database table
4. Builds a new Express router with 5 endpoints
5. Mounts the router at `/api/<tableName>`

All without restarting the server!

---

## Notes

### Database
- Uses **LowDB** (JSON file-based) for simplicity
- For production, swap with PostgreSQL/MySQL by updating `db.ts`
- No ORM needed; custom data access layer provides ORM-like interface

### Security
- JWT tokens expire in 2 hours
- All write operations require authentication
- RBAC enforced via middleware on every request
- Ownership rules prevent unauthorized modifications

### Limitations
- Relation fields are stored as IDs (no foreign key constraints)
- Default values and relations defined in types but not exposed in UI form
- Schema migrations must be done manually

### Extensibility
The modular architecture makes it easy to:
- Add new field types (edit `types.ts` and `RecordForm.tsx`)
- Add new roles (update `auth.ts` and RBAC config)
- Swap databases (replace `db.ts` implementation)
- Add more validation rules (extend Zod schemas)

---

## Demo Script (5 minutes)

1. **Login** as Admin (userId: 1, role: Admin)
2. **View** existing Product model
3. **Create** new "Employee" model:
   - Add fields: fullName, department, salary, isActive
   - Set RBAC: Admin=all, Manager=create/read/update, Viewer=read
4. **Publish** → Show file created in `backend/models/`
5. **Create** records in Employee table
6. **Edit/Delete** records (demonstrate ownership)
7. **Login** as Viewer → Try to create → Show 403 Forbidden
8. **Show** dynamic API endpoints in browser DevTools

---

## Contributing

This is a demo project for educational purposes. Feel free to fork and extend!

---

## License

MIT

---

## Contact

For questions about this implementation, please refer to the code documentation or create an issue.

---

**Project Status:** ✅ Complete and ready for demonstration  
**Assignment Compliance:** 100% of core requirements met  
**Bonus Features:** Versioning, Audit Logs, Hot Reload
