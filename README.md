# User Registration Management System

A full-stack user registration and management application. The React interface communicates with an Express API backed by MongoDB.

## Features

- Register users with contact details, date of birth, country/state, hobbies, address, and a profile picture
- Edit user details and optionally change a password
- Search users by name or email and filter by status
- View, activate/deactivate, and delete users
- Validate form data and hash passwords before storing them

## Screenshots

The sample record in the user-management screenshot has been redacted for privacy.

![Registration form](docs/screenshots/registration-form.png)

![User management table and actions](docs/screenshots/user-management.png)

## Tech Stack

- Frontend: React, Vite
- Backend: Node.js, Express
- Database: MongoDB with Mongoose

## Requirements

- Node.js 18 or later and npm
- A MongoDB instance, local or hosted

## Getting Started

1. Clone the repository and install dependencies from the project root:

   ```sh
   git clone https://github.com/Mallikarjuna-20/synmatrix.git
   cd synmatrix
   npm install
   ```

2. Create `server/.env` and set your MongoDB connection string:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/user_registration_management
   PORT=5000
   ```

   Replace the example URI with your MongoDB connection string if using a hosted database. Keep `.env` private; it is excluded from Git.

3. Start the API and frontend together:

   ```sh
   npm run dev
   ```

   Open [http://localhost:5173](http://localhost:5173). The API runs on port `5000`, and Vite proxies `/api` requests to it.

## Production Build

Build the frontend with:

```sh
npm run build --workspace client
```

Start the API with:

```sh
npm start --workspace server
```

Configure `MONGODB_URI` in the server's environment. `PORT` is optional and defaults to `5000`.

## API Endpoints

All endpoints are prefixed with `/api/users`.

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | List users; supports `search` and `status` query parameters |
| `GET` | `/:id` | Get a user |
| `POST` | `/` | Register a user |
| `PUT` | `/:id` | Update a user |
| `PATCH` | `/:id/status` | Set status to `Active` or `Inactive` |
| `DELETE` | `/:id` | Delete a user |

Registration and update requests use `multipart/form-data` when uploading a profile picture. Pictures must be JPG, PNG, or WebP and no larger than 2 MB.

## Security Note

This project does not currently implement administrator authentication or authorization. Do not expose it publicly with real user data until access controls and production security settings are added.
