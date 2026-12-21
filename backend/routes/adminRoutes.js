const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { connectDB } = require('../db');
const verifyAdmin = require('../middleware/authMiddleware');

const router = express.Router();

// Create first admin account
router.post('/setup', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password || password.length < 8) {
            return res.status(400).json({
                message: 'Username and password of at least 8 characters are required'
            });
        }

        const pool = await connectDB();

        const existing = await pool.request()
            .input('Username', username)
            .query('SELECT AdminID FROM Admins WHERE Username = @Username');

        if (existing.recordset.length > 0) {
            return res.status(409).json({
                message: 'Admin already exists'
            });
        }

        const count = await pool.request()
            .query('SELECT COUNT(*) AS total FROM Admins');

        if (count.recordset[0].total > 0) {
            return res.status(403).json({
                message: 'Admin setup is already completed'
            });
        }

        const hash = await bcrypt.hash(password, 12);

        await pool.request()
            .input('Username', username)
            .input('PasswordHash', hash)
            .query(`
                INSERT INTO Admins (Username, PasswordHash)
                VALUES (@Username, @PasswordHash)
            `);

        res.status(201).json({
            message: 'Admin account created successfully'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Admin setup failed' });
    }
});

// Admin login
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: 'Username and password are required'
            });
        }

        const pool = await connectDB();

        const result = await pool.request()
            .input('Username', username)
            .query('SELECT * FROM Admins WHERE Username = @Username');

        if (result.recordset.length === 0) {
            return res.status(401).json({
                message: 'Invalid username or password'
            });
        }

        const admin = result.recordset[0];

        const validPassword = await bcrypt.compare(
            password,
            admin.PasswordHash
        );

        if (!validPassword) {
            return res.status(401).json({
                message: 'Invalid username or password'
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
        }

        const token = jwt.sign(
            {
                adminID: admin.AdminID,
                role: 'admin'
            },
            process.env.JWT_SECRET,
            { expiresIn: '2h' }
        );

        res.json({
            message: 'Login successful',
            token,
            admin: {
                adminID: admin.AdminID,
                username: admin.Username
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Login failed' });
    }
});


// Admin Dashboard Statistics
router.get('/dashboard', verifyAdmin, async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(`
            SELECT
                (SELECT COUNT(*) FROM Events) AS TotalEvents,

                (SELECT COUNT(*) FROM Registrations)
                AS TotalRegistrations,

                (SELECT ISNULL(SUM(AvailableSeats), 0)
                 FROM Events) AS AvailableSeats,

                (SELECT COUNT(*)
                 FROM Events
                 WHERE EventDate < CAST(GETDATE() AS DATE)
                    OR AvailableSeats <= 0)
                AS CompletedClosedEvents
        `);

        res.json({
            message: 'Dashboard statistics retrieved successfully',
            statistics: result.recordset[0]
        });

    } catch (error) {
        console.error('Dashboard Error:', error);

        res.status(500).json({
            message: 'Failed to retrieve dashboard statistics'
        });
    }
});

module.exports = router;