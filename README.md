# CADSYNC – Collaborative CAD Viewer

**A Modern Web-Based 3D CAD Model Viewing and Collaboration Platform**

## Overview

CADSYNC is a web-based CAD viewer application designed to simplify 3D model visualization, project management, model comparison, and team collaboration.

The platform provides an organized workspace where users can upload, view, compare, annotate, and manage their CAD projects through a professional interface.

## Key Features

- **Dashboard** – Overview of projects and workspace activities.
- **My Projects** – Manage projects and monitor project status.
- **3D Model Viewer** – View and interact with 3D CAD models.
- **Model Comparison** – Compare different CAD models.
- **Annotations** – Add notes and annotations to models.
- **History** – Track previous project activities.
- **Team Collaboration** – Manage team-related workspace activities.
- **User Authentication** – Register and log in securely.
- **Settings** – Manage profile, security, preferences, and workspace settings.

## Technology Stack

### Frontend
- React.js
- JavaScript
- Vite
- CSS
- Three.js
- React Three Fiber

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

## Project Structure

```text
CADSYNC/
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── src/
│   ├── pages/
│   ├── App.jsx
│   ├── Settings.jsx
│   └── main.jsx
├── public/
├── index.html
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sabarishwaran-06/CADSYNC.git
cd CADSYNC
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 5. Start the Backend

```bash
node server.js
```

### 6. Start the Frontend

Open another terminal in the project root:

```bash
npm run dev
```

Open the local development URL displayed in the terminal.

## Security

- Password hashing using bcryptjs.
- JWT-based authentication.
- Environment variables for sensitive configuration.
- Database credentials are excluded from version control.

## Future Enhancements

- Advanced CAD file format support.
- Real-time multi-user collaboration.
- Cloud-based project storage.
- Advanced model annotation tools.
- Role-based team permissions.
- Detailed project activity reports.

## License

This project is intended for educational and development purposes.
