# Multi-Tenant Feature Flag Management System

A lightweight, multi-tenant SaaS application designed to manage feature flags across different organizations. This system provides role-based access for Super Admins, Organization Admins, and End Users to securely provision, manage, and check feature flags.



## Application Screenshots

### Landing Page
> *(Insert screenshot of the main landing page here: `http://localhost:3000/`)*

### Super Admin Dashboard
> *(Insert screenshot of the Super Admin panel here: `http://localhost:3000/super-admin`)*

### Organization Admin Dashboard
> *(Insert screenshot of the Admin managing flags here: `http://localhost:3000/admin`)*

### End User Check
> *(Insert screenshot of the User checking a flag here: `http://localhost:3000/user`)*


## Architecture & Technology Stack

- **Backend Environment:** Node.js
- **Web Framework:** Express.js (Chosen for its simplicity, fast setup, and unopinionated routing structure, which is ideal for a small-scale REST API).
- **Database:** SQLite via `sqlite3` (Chosen for its lightweight, zero-configuration setup while still providing full relational database capabilities and efficient persistent file storage).
- **Frontend:** Vanilla HTML/CSS/JavaScript (Chosen to demonstrate fundamental DOM manipulation and API integration without the overhead of a large framework).
- **Authentication:** Custom JWT-based Authentication (JSON Web Tokens provide a stateless, secure mechanism for handling user sessions without relying on third-party providers).
- **Password Hashing:** `bcryptjs` (Industry standard for securely hashing and salting passwords).
- **Environment Management:** `dotenv` (Used to securely manage secrets and credentials outside of the source code).

## System Features

### 1. Super Admin Portal
* **Purpose:** Software host management.
* **Access:** Static secure credentials loaded via environment variables.
* **Capabilities:** 
  - Secure login.
  - Create new organizations.
  - View the list of all registered organizations.

### 2. Organization Admin Portal
* **Purpose:** Tenant-specific feature flag management.
* **Access:** Requires account creation tied to a specific organization.
* **Capabilities:**
  - Secure signup and login.
  - Create new feature flags (scoped strictly to their organization).
  - Enable or disable feature flags in real-time.
  - Delete feature flags.

### 3. End User Portal
* **Purpose:** Client-facing flag resolution.
* **Access:** Publicly accessible interface.
* **Capabilities:**
  - Select an organization from a dynamically populated dropdown (ensuring invalid organizations cannot be queried).
  - Input a feature key to check its current status (Enabled, Disabled, or Not Found).

## Assignment Requirements Checklist

- [x] **Backend:** Node.js with any framework (Implemented using Express.js).
- [x] **Frontend:** Any framework or plain HTML/JS (Implemented using clean, plain HTML/JS for simplicity).
- [x] **Database:** Any SQL or NoSQL (Implemented using SQLite for persistent, relational data storage).
- [x] **Authentication:** Custom implementation only, no third-party providers (Implemented using custom JWT generation and validation).
- [x] **Super Admin Role:** Uses static credentials to log in, create orgs, and view orgs.
- [x] **Organization Admin Role:** Belongs to one org, can sign up, log in, create, update, and delete flags.
- [x] **End User Role:** Can submit a form to check whether a specific feature is enabled for their organization.
- [x] **Persistent Storage:** Data is stored persistently in `data.db`.

## Setup & Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the root directory with the following variables:
   ```env
   JWT_SECRET=your_secure_jwt_secret
   SUPER_ADMIN_USER=superadmin
   SUPER_ADMIN_PASS=admin123
   PORT=3000
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Access the application at `http://localhost:3000`.