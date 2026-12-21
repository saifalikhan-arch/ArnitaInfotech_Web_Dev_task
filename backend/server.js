
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const { connectDB } = require('./db');
const verifyAdmin = require('./middleware/authMiddleware');

const eventRoutes = require('./routes/eventRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Frontend files are inside D:\event hub\frontend
const frontendPath = path.join(__dirname, '..', 'frontend');

// Serve frontend files
app.use(express.static(frontendPath));

// Homepage
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// Homepage
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// Event APIs
app.use('/api/events', eventRoutes);

// Registration APIs
app.use('/api/registrations', registrationRoutes);

// Admin APIs
app.use('/api/admin', adminRoutes);

// Protected authentication test
app.get('/api/admin/test', verifyAdmin, (req, res) => {
    res.json({
        message: 'Admin authentication verified successfully!',
        adminID: req.admin.adminID
    });
});

// Server port
const PORT = 5000;

// Start server and connect database
async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log('Microsoft SQL Server Connected Successfully!');
            console.log(`EventHub website: http://localhost:${PORT}`);
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.log('Server could not start:', error.message);
    }
}

startServer();
