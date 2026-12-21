

const express = require('express');
const router = express.Router();
const { sql } = require('../db');
const verifyAdmin = require('../middleware/authMiddleware');

// Get all events (public)
router.get('/', async (req, res) => {
    try {
        const result = await sql.query`
            SELECT * FROM Events ORDER BY EventDate
        `;
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get one event by ID (public)
router.get('/:id', async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'Invalid event ID.' });
        }

        const result = await sql.query`
            SELECT * FROM Events WHERE EventID = ${id}
        `;

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add a new event (admin only)
router.post('/', verifyAdmin, async (req, res) => {
    try {
        const {
            EventName,
            EventDate,
            EventTime,
            Venue,
            Description,
            Organizer,
            TotalSeats
        } = req.body;

        const seats = Number(TotalSeats);

        if (
            !EventName || !EventDate || !EventTime ||
            !Venue || !Description || !Organizer ||
            !Number.isInteger(seats) || seats <= 0
        ) {
            return res.status(400).json({
                message: 'Please provide all event details and a valid seat count.'
            });
        }

        const result = await sql.query`
            INSERT INTO Events
            (EventName, EventDate, EventTime, Venue, Description,
             Organizer, TotalSeats, AvailableSeats)
            OUTPUT INSERTED.*
            VALUES
            (${EventName}, ${EventDate}, ${EventTime}, ${Venue},
             ${Description}, ${Organizer}, ${seats}, ${seats})
        `;

        res.status(201).json({
            message: 'Event added successfully.',
            event: result.recordset[0]
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update an event (admin only)
router.put('/:id', verifyAdmin, async (req, res) => {
    try {
        const id = Number(req.params.id);
        const {
            EventName,
            EventDate,
            EventTime,
            Venue,
            Description,
            Organizer,
            TotalSeats
        } = req.body;

        const seats = Number(TotalSeats);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'Invalid event ID.' });
        }

        if (
            !EventName || !EventDate || !EventTime ||
            !Venue || !Description || !Organizer ||
            !Number.isInteger(seats) || seats <= 0
        ) {
            return res.status(400).json({
                message: 'Please provide all event details and a valid seat count.'
            });
        }

        const existing = await sql.query`
            SELECT TotalSeats, AvailableSeats
            FROM Events WHERE EventID = ${id}
        `;

        if (existing.recordset.length === 0) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        const oldEvent = existing.recordset[0];
        const registeredSeats = oldEvent.TotalSeats - oldEvent.AvailableSeats;

        if (seats < registeredSeats) {
            return res.status(400).json({
                message: `Total seats cannot be less than ${registeredSeats}, the number already registered.`
            });
        }

        const newAvailableSeats = seats - registeredSeats;

        const result = await sql.query`
            UPDATE Events
            SET EventName = ${EventName},
                EventDate = ${EventDate},
                EventTime = ${EventTime},
                Venue = ${Venue},
                Description = ${Description},
                Organizer = ${Organizer},
                TotalSeats = ${seats},
                AvailableSeats = ${newAvailableSeats}
            OUTPUT INSERTED.*
            WHERE EventID = ${id}
        `;

        res.json({
            message: 'Event updated successfully.',
            event: result.recordset[0]
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete an event (admin only)
router.delete('/:id', verifyAdmin, async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ message: 'Invalid event ID.' });
        }

        const existing = await sql.query`
            SELECT EventID FROM Events WHERE EventID = ${id}
        `;

        if (existing.recordset.length === 0) {
            return res.status(404).json({ message: 'Event not found.' });
        }

        const registrations = await sql.query`
            SELECT COUNT(*) AS RegistrationCount
            FROM Registrations WHERE EventID = ${id}
        `;

        if (registrations.recordset[0].RegistrationCount > 0) {
            return res.status(409).json({
                message: 'This event has registrations and cannot be deleted.'
            });
        }

        await sql.query`
            DELETE FROM Events WHERE EventID = ${id}
        `;

        res.json({ message: 'Event deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
