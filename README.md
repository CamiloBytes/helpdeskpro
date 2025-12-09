# HelpDesk Pro - Support Ticket System

## 1. General Description
HelpDesk Pro is a comprehensive support ticket management system designed to streamline communication between clients and support agents. It features a modern, responsive user interface built with Next.js and Tailwind CSS, offering role-based access control for secure and efficient ticket handling.

**Key Features:**
*   **Role-Based Access:** Distinct dashboards and capabilities for Clients and Agents.
*   **Ticket Management:** Create, read, update, and delete (Agents only) tickets.
*   **Real-time Status:** Track ticket progress through Open, In Progress, Resolved, and Closed statuses.
*   **Priority Levels:** Assign Low, Medium, or High priority to tickets.
*   **Comment System:** Threaded communication within each ticket.
*   **User Management:** Agents can create new user accounts directly from their dashboard.
*   **Advanced Search & Filtering:** Filter tickets by status, priority, and search by text.


## 2. Prerequisites

Before you begin, ensure you have the following installed:
*   **Node.js**
*   **npm** 
*   **PostgreSQL** 
*   **Git**

### Environment Variables
Create a `.env` file in the root directory with the following variables:

```env
# Database Connection
DATABASE_URL="postgresql://user:password@localhost:5432/helpdeskpro?schema=public"

# NextAuth Configuration
AUTH_SECRET="your-super-secret-auth-key" # Generate with: openssl rand -base64 32
NEXTAUTH_URL="http://localhost:3000"

```

## 3. Installation & Setup

Follow these steps to clone and run the project locally:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/CamiloBytes/helpdeskpro
    cd helpdeskpro
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up the database:**
    ```bash
    npx prisma generate
    npx prisma db push
    # or for migration history
    npx prisma migrate dev --name init
    ```

4.  **Seed the database (Optional):**
    If you have a seed script, run it to create initial admin/agent users.
    ```bash
    npx prisma db seed
    ```

5.  **Run the development server:**
    ```bash
    npm run dev
    ```

6.  **Access the application:**
    Open [http://localhost:3000](http://localhost:3000) in your browser.


## 4. Coder Details

*   **Name:** Camilo Andres Parra LUna
*   **Clan:** Macondo 
*   **Email:** camiloandres02222@gmail.com
*   **ID Document:** 1043136986

---
*Project developed for the Full Stack Web Development Bootcamp.*
