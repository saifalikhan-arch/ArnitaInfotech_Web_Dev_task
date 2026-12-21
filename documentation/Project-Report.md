
# EventHub – Online Event Registration System

## 1. Introduction
EventHub is a web-based application designed to simplify event management and student registration. Students can view available events, register online and receive confirmation. Administrators can manage events and monitor registrations through a dashboard.

## 2. Problem Statement
Traditional event registration methods often involve manual forms and spreadsheets. These methods can make participant tracking, seat management and event updates difficult. EventHub provides a centralized digital solution.

## 3. Objectives
- Develop an online event registration platform.
- Allow students to register for available events.
- Provide registration confirmation and printable receipts.
- Allow administrators to manage events.
- Maintain participant information in a database.
- Protect administrative operations through authentication.

## 4. Technologies Used
- Frontend: HTML, CSS, JavaScript
- Backend: Node.js and Express.js
- Database: Microsoft SQL Server
- Authentication: JWT and bcrypt
- Development environment: Visual Studio Code

## 5. System Modules

### 5.1 Student Module
Students can browse events, enter their details, register for events and receive a confirmation receipt.

### 5.2 Admin Module
Administrators can log in, add events, edit events, delete events, view participants, search registrations and cancel registrations.

### 5.3 Database Module
Microsoft SQL Server stores event and registration information.

### 5.4 Authentication Module
JWT-based authentication protects administrative routes. Passwords are hashed using bcrypt.

## 6. System Architecture
The application follows a client-server architecture.

1. The frontend provides the user interface.
2. JavaScript communicates with the backend through API requests.
3. Node.js and Express.js process requests.
4. Microsoft SQL Server stores application data.
5. The backend returns responses to the frontend.

## 7. Testing
The following features were tested during development:

- Student event registration.
- Registration confirmation.
- Admin login.
- Adding, editing and deleting events.
- Viewing and searching participants.
- Cancelling registrations.
- Dashboard statistics.
- Protection of admin routes against unauthenticated access.

## 8. Security Features
- JWT authentication for administrator access.
- Password hashing using bcrypt.
- Environment variables for configuration and secrets.
- Protected administrative API routes.

## 9. Limitations
- The application requires a configured backend and database.
- Internet access and online deployment depend on hosting configuration.
- The current implementation uses Microsoft SQL Server.

## 10. Future Scope
- Email confirmation for registrations.
- Online payment integration.
- Event reminders.
- Improved reporting and analytics.
- Cloud deployment.

## 11. Conclusion
EventHub provides a centralized platform for online event registration and administration. It reduces manual work and makes event and participant management easier through a web-based interface.

## 12. Author
Saif Ali Khan
