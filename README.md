
# EventHub – Online Event Registration System

EventHub is a web-based event registration system that allows students to explore upcoming events and register online. It also provides an admin dashboard to manage events and student registrations.

## Features

### Student
- View available events.
- Register for events.
- Receive registration confirmation.
- Print registration receipts.

### Admin
- Secure admin login.
- Add, edit, and delete events.
- View registered participants.
- Search and filter registrations.
- Cancel registrations.
- View dashboard statistics.

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** Microsoft SQL Server
- **Authentication:** JWT and bcrypt

## Project Structure

```text
EventHub/
├── backend/
│   ├── middleware/
│   └── routes/
├── frontend/
├── database/
├── documentation/
├── screenshots/
└── README.md
```

## Local Setup

1. Install Node.js.
2. Configure Microsoft SQL Server.
3. Configure the backend `.env` file.
4. Install backend dependencies using `npm install`.
5. Start the backend using `node server.js`.
6. Open `http://localhost:5000` in your browser.

## Security

- Admin routes are protected using JWT authentication.
- Passwords are securely hashed.
- Environment variables are excluded from GitHub.


---

## Application Screenshots

### 1. Student Homepage
![Student Homepage](screenshots/student-homepage.png)

### 2. Student Registration
![Student Registration](screenshots/student-registration.png)

### 3. Registration Confirmation
![Registration Receipt](screenshots/registration-receipt.png)

### 4. Admin Login
![Admin Login](screenshots/admin-login.png)

### 5. Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### 6. Event Management
![Event Management](screenshots/event-management.png)

### 7. Participant Management
![Participant Management](screenshots/participant-management.png)


## Author

**Saif Ali Khan**

EventHub – Online Event Registration System
