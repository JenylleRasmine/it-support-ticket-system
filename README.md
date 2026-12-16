# IT Support Ticket System

A full-stack IT support ticket management application built with Next.js, TypeScript, and PostgreSQL. Designed to help support teams manage requests, assign agents, track issue progress, and maintain a history of support activities.

## Live Demo

Try the deployed application:

[**IT Support Ticket System – Live Demo**](https://tickets.jenmacabugao.com/login)

### Demo Accounts

Use these accounts to explore the application's different user roles:

| Role | Email | Password |
|---|---|---|
| Administrator | `demo_admin@example.com` | `DemoAdmin2026!` |
| Support Agent | `demo_agent@example.com` | `DemoAgent2026!` |

These accounts are intended for demonstration purposes. Please avoid entering personal or sensitive information.

## Source Code

https://github.com/JenylleRasmine/it-support-ticket-system

## Screenshots

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Tickets
![Tickets](./screenshots/tickets.png)

### Ticket Creation
![Ticket Creation](./screenshots/ticket-creation.png)

### Ticket Details
![Ticket Details](./screenshots/ticket-details.png)

### User Management
![User Management](./screenshots/users.png)

## Features

- **Dashboard** – View ticket statistics, priority breakdowns, and recently created tickets.
- **Ticket Management** – Create, edit, assign, filter, search, and track support tickets.
- **Ticket Archiving** – Archive resolved or closed tickets and restore them when needed.
- **User Management** – Create users, manage roles, deactivate accounts, and reset passwords.
- **Requester Management** – Maintain requester information independently of application user accounts.
- **Category Management** – Organize tickets by support category.
- **Comments** – Add troubleshooting notes and collaborate on tickets.
- **Activity History** – Track important ticket events and changes.
- **Profile Settings** – Update profile information and change passwords.
- **Role-Based Access Control** – Restrict access and actions based on user roles.
- **Search and Filtering** – Quickly find tickets, users, requesters, and categories.
- **Responsive Interface** – Designed for desktop, tablet, and mobile devices.

## User Roles and Permissions

| Feature | Admin | Agent |
|---|---|---|
| View all tickets | Yes | No |
| View assigned tickets | Yes | Yes |
| Create tickets | Yes | Yes |
| Assign tickets to other agents | Yes | No |
| Manage users | Yes | No |
| Manage categories | Yes | No |
| Manage requesters | Yes | No |
| Add requesters | Yes | Yes |
| Comment on tickets | Yes | Yes |
| View activity history | Yes | Yes |

Agents can only access tickets assigned to them. Archived tickets are read-only until restored.

## Tech Stack

- **Framework:** Next.js
- **Language:** TypeScript
- **Frontend:** React
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **Authentication:** Auth.js (NextAuth.js)
- **Form Handling:** React Hook Form
- **Validation:** Zod
- **Password Hashing:** bcryptjs
- **UI Components:** Base UI
- **Icons:** Lucide React

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/JenylleRasmine/it-support-ticket-system.git
   cd it-support-ticket-system
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env.local` file in the project root and configure the required environment variables.

4. Run database migrations:

   ```bash
   npm run db:migrate
   ```

5. (Optional) Seed the database with sample development data:

   ```bash
   npm run db:seed
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Configure the following environment variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL database connection string |
| `AUTH_SECRET` | Secret used by Auth.js for authentication |

Generate an authentication secret with:

```bash
npx auth secret
```

Never commit `.env.local` or expose real credentials.

## Database Commands

| Command | Description |
|---|---|
| `npm run db:generate` | Generate SQL migrations from schema changes |
| `npm run db:migrate` | Apply pending database migrations |
| `npm run db:push` | Push schema changes directly to the database |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run db:seed` | Insert sample development data |

The project includes generated SQL migration files in `drizzle/migrations`.

## Sample Development Accounts

The optional seed script creates sample admin and agent accounts, categories, and requesters for local development.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Password123!` |
| Agent | `agent@example.com` | `Password123!` |

**Important:** These credentials are intended for local development only. Do not use them in a publicly accessible production environment.

## Project Status

This project was built as a portfolio application to demonstrate full-stack development, authentication, database management, role-based authorization, data validation, and responsive interface development.