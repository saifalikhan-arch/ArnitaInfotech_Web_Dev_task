
const API_URL = 'http://localhost:5000/api/admin';
const EVENTS_URL = 'http://localhost:5000/api/events';
const REGISTRATIONS_URL = 'http://localhost:5000/api/registrations';

// ==========================================
// AUTHENTICATION
// ==========================================

function getToken() {
    return sessionStorage.getItem('adminToken');
}

// Admin login
const loginForm = document.getElementById('loginForm');

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const message = document.getElementById('loginMessage');
        const button = document.getElementById('loginButton');

        button.disabled = true;
        button.textContent = 'Logging in...';
        message.textContent = '';

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            sessionStorage.setItem('adminToken', data.token);
            sessionStorage.setItem('adminUsername', data.admin.username);

            window.location.href = 'admin-dashboard.html';

        } catch (error) {
            message.textContent = error.message;
        } finally {
            button.disabled = false;
            button.textContent = 'Login';
        }
    });
}

// ==========================================
// DASHBOARD INITIALIZATION
// ==========================================

const totalEventsElement = document.getElementById('totalEvents');

if (totalEventsElement) {
    const token = getToken();

    if (!token) {
        window.location.href = 'admin-login.html';
    } else {
        document.getElementById('adminName').textContent =
            sessionStorage.getItem('adminUsername') || 'Administrator';

        loadDashboard(token);
        loadEvents();
        loadParticipants();
    }
}

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

async function loadDashboard(token) {
    try {
        const response = await fetch(`${API_URL}/dashboard`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to load dashboard');
        }

        const stats = data.statistics;

        document.getElementById('totalEvents').textContent = stats.TotalEvents;
        document.getElementById('totalRegistrations').textContent = stats.TotalRegistrations;
        document.getElementById('availableSeats').textContent = stats.AvailableSeats;
        document.getElementById('completedEvents').textContent = stats.CompletedClosedEvents;

    } catch (error) {
        alert(error.message);
        sessionStorage.clear();
        window.location.href = 'admin-login.html';
    }
}

// ==========================================
// LOAD ALL EVENTS
// ==========================================

async function loadEvents() {
    const tableBody = document.getElementById('eventsTableBody');

    if (!tableBody) return;

    try {
        const response = await fetch(EVENTS_URL);
        const events = await response.json();

        if (!response.ok) {
            throw new Error(events.message || 'Unable to load events');
        }

        tableBody.innerHTML = '';

        if (events.length === 0) {
            tableBody.innerHTML =
                '<tr><td colspan="8">No events found.</td></tr>';
            updateEventFilter([]);
            return;
        }

        events.forEach(event => {
            const row = document.createElement('tr');

            const values = [
                event.EventID,
                event.EventName,
                String(event.EventDate).substring(0, 10),
                String(event.EventTime).substring(11, 16),
                event.Venue,
                event.TotalSeats,
                event.AvailableSeats
            ];

            values.forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value ?? '';
                row.appendChild(cell);
            });

            const actions = document.createElement('td');

            const editButton = document.createElement('button');
            editButton.type = 'button';
            editButton.textContent = 'Edit';
            editButton.className = 'edit-event-button';
            editButton.addEventListener('click', () => editEvent(event));

            const deleteButton = document.createElement('button');
            deleteButton.type = 'button';
            deleteButton.textContent = 'Delete';
            deleteButton.className = 'delete-event-button';
            deleteButton.addEventListener('click', () => deleteEvent(event.EventID));

            actions.appendChild(editButton);
            actions.appendChild(deleteButton);
            row.appendChild(actions);

            tableBody.appendChild(row);
        });

        updateEventFilter(events);

    } catch (error) {
        tableBody.innerHTML = '';
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 8;
        cell.textContent = error.message;
        row.appendChild(cell);
        tableBody.appendChild(row);
    }
}

// ==========================================
// EVENT FILTER OPTIONS
// ==========================================

function updateEventFilter(events) {
    const filter = document.getElementById('participantEventFilter');

    if (!filter) return;

    const selectedValue = filter.value;

    filter.innerHTML = '';

    const allOption = document.createElement('option');
    allOption.value = '';
    allOption.textContent = 'All Events';
    filter.appendChild(allOption);

    events.forEach(event => {
        const option = document.createElement('option');
        option.value = event.EventID;
        option.textContent = event.EventName;
        filter.appendChild(option);
    });

    filter.value = selectedValue;
}

// ==========================================
// ADD NEW EVENT
// ==========================================

const addEventButton = document.getElementById('addEventButton');

if (addEventButton) {
    addEventButton.addEventListener('click', () => {
        resetEventForm();

        document.getElementById('eventFormTitle').textContent = 'Add New Event';
        document.getElementById('eventFormSection').hidden = false;

        document.getElementById('eventFormSection').scrollIntoView({
            behavior: 'smooth'
        });
    });
}

// ==========================================
// EDIT EVENT
// ==========================================

function editEvent(event) {
    document.getElementById('eventId').value = event.EventID;
    document.getElementById('eventName').value = event.EventName;
    document.getElementById('eventDate').value =
        String(event.EventDate).substring(0, 10);
    document.getElementById('eventTime').value =
        String(event.EventTime).substring(11, 16);
    document.getElementById('eventVenue').value = event.Venue;
    document.getElementById('eventOrganizer').value = event.Organizer;
    document.getElementById('totalSeats').value = event.TotalSeats;
    document.getElementById('eventDescription').value = event.Description;

    document.getElementById('eventFormTitle').textContent = 'Edit Event';
    document.getElementById('eventFormMessage').textContent = '';
    document.getElementById('eventFormSection').hidden = false;

    document.getElementById('eventFormSection').scrollIntoView({
        behavior: 'smooth'
    });
}

// Reset event form
function resetEventForm() {
    document.getElementById('eventForm').reset();
    document.getElementById('eventId').value = '';
    document.getElementById('eventFormMessage').textContent = '';
}

// Cancel event form
const cancelEventButton = document.getElementById('cancelEventButton');

if (cancelEventButton) {
    cancelEventButton.addEventListener('click', () => {
        resetEventForm();
        document.getElementById('eventFormSection').hidden = true;
    });
}

// ==========================================
// SAVE EVENT
// ==========================================

const eventForm = document.getElementById('eventForm');

if (eventForm) {
    eventForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const token = getToken();
        const eventId = document.getElementById('eventId').value;
        const message = document.getElementById('eventFormMessage');
        const saveButton = document.getElementById('saveEventButton');

        if (!token) {
            window.location.href = 'admin-login.html';
            return;
        }

        const eventData = {
            EventName: document.getElementById('eventName').value.trim(),
            EventDate: document.getElementById('eventDate').value,
            EventTime: document.getElementById('eventTime').value,
            Venue: document.getElementById('eventVenue').value.trim(),
            Organizer: document.getElementById('eventOrganizer').value.trim(),
            TotalSeats: Number(document.getElementById('totalSeats').value),
            Description: document.getElementById('eventDescription').value.trim()
        };

        if (Object.values(eventData).some(value => value === '') ||
            !Number.isInteger(eventData.TotalSeats) ||
            eventData.TotalSeats <= 0) {
            message.textContent = 'Please enter valid details in all fields.';
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = 'Saving...';
        message.textContent = '';

        try {
            const response = await fetch(
                eventId ? `${EVENTS_URL}/${eventId}` : EVENTS_URL,
                {
                    method: eventId ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(eventData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to save event');
            }

            document.getElementById('eventMessage').textContent = data.message;

            resetEventForm();
            document.getElementById('eventFormSection').hidden = true;

            await loadEvents();
            await loadDashboard(token);

        } catch (error) {
            message.textContent = error.message;
        } finally {
            saveButton.disabled = false;
            saveButton.textContent = 'Save Event';
        }
    });
}

// ==========================================
// DELETE EVENT
// ==========================================

async function deleteEvent(eventId) {
    const confirmed = confirm('Are you sure you want to delete this event?');

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
        window.location.href = 'admin-login.html';
        return;
    }

    try {
        const response = await fetch(`${EVENTS_URL}/${eventId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to delete event');
        }

        document.getElementById('eventMessage').textContent = data.message;

        await loadEvents();
        await loadDashboard(token);

    } catch (error) {
        document.getElementById('eventMessage').textContent = error.message;
    }
}

// ==========================================
// PARTICIPANT MANAGEMENT
// ==========================================

let allParticipants = [];

// Load participants from protected API
async function loadParticipants() {
    const tableBody = document.getElementById('participantsTableBody');

    if (!tableBody) return;

    const token = getToken();

    if (!token) {
        window.location.href = 'admin-login.html';
        return;
    }

    tableBody.innerHTML =
        '<tr><td colspan="9">Loading participants...</td></tr>';

    try {
        const response = await fetch(REGISTRATIONS_URL, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                sessionStorage.clear();
                window.location.href = 'admin-login.html';
                return;
            }

            throw new Error(data.message || 'Unable to load participants');
        }

        allParticipants = data;
        displayParticipants(allParticipants);

    } catch (error) {
        tableBody.innerHTML = '';

        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 9;
        cell.textContent = error.message;

        row.appendChild(cell);
        tableBody.appendChild(row);
    }
}

// Display participants in table
function displayParticipants(participants) {
    const tableBody = document.getElementById('participantsTableBody');

    if (!tableBody) return;

    tableBody.innerHTML = '';

    if (participants.length === 0) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');

        cell.colSpan = 9;
        cell.textContent = 'No participants found.';

        row.appendChild(cell);
        tableBody.appendChild(row);
        return;
    }

    participants.forEach(participant => {
        const row = document.createElement('tr');

        const values = [
            participant.RegistrationID,
            participant.Name,
            participant.Email,
            participant.Mobile,
            participant.College,
            participant.EventName,
            participant.RegistrationDate
                ? new Date(participant.RegistrationDate).toLocaleDateString()
                : 'N/A',
            participant.Status || 'Registered'
        ];

        values.forEach((value, index) => {
            const cell = document.createElement('td');
            cell.textContent = value ?? '';

            if (index === 7) {
                cell.className =
                    String(value).toLowerCase() === 'cancelled'
                        ? 'status-cancelled'
                        : 'status-registered';
            }

            row.appendChild(cell);
        });

        const actions = document.createElement('td');

        if (participant.Status === 'Registered') {
            const cancelButton = document.createElement('button');

            cancelButton.type = 'button';
            cancelButton.textContent = 'Cancel';
            cancelButton.className = 'delete-event-button';

            cancelButton.addEventListener('click', () => {
                cancelRegistration(participant.RegistrationID);
            });

            actions.appendChild(cancelButton);
        } else {
            actions.textContent = 'No action';
        }

        row.appendChild(actions);
        tableBody.appendChild(row);
    });
}

// Search and filter participants
function filterParticipants() {
    const searchInput = document.getElementById('participantSearch');
    const eventFilter = document.getElementById('participantEventFilter');

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : '';

    const selectedEvent = eventFilter ? eventFilter.value : '';

    const filteredParticipants = allParticipants.filter(participant => {
        const matchesSearch =
            String(participant.Name || '').toLowerCase().includes(searchText) ||
            String(participant.Email || '').toLowerCase().includes(searchText) ||
            String(participant.Mobile || '').toLowerCase().includes(searchText);

        const matchesEvent =
            !selectedEvent ||
            String(participant.EventID) === selectedEvent;

        return matchesSearch && matchesEvent;
    });

    displayParticipants(filteredParticipants);
}

// Search input
const participantSearch = document.getElementById('participantSearch');

if (participantSearch) {
    participantSearch.addEventListener('input', filterParticipants);
}

// Event filter
const participantEventFilter =
    document.getElementById('participantEventFilter');

if (participantEventFilter) {
    participantEventFilter.addEventListener('change', filterParticipants);
}

// Cancel participant registration
async function cancelRegistration(registrationID) {
    const confirmed = confirm(
        'Are you sure you want to cancel this participant registration?'
    );

    if (!confirmed) return;

    const token = getToken();

    if (!token) {
        window.location.href = 'admin-login.html';
        return;
    }

    const message = document.getElementById('participantMessage');

    try {
        const response = await fetch(
            `${REGISTRATIONS_URL}/${registrationID}`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Unable to cancel registration');
        }

        message.textContent = data.message;

        await loadParticipants();
        await loadDashboard(token);

    } catch (error) {
        message.textContent = error.message;
    }
}

// ==========================================
// LOGOUT
// ==========================================

const logoutButton = document.getElementById('logoutButton');

if (logoutButton) {
    logoutButton.addEventListener('click', () => {
        sessionStorage.clear();
        window.location.href = 'admin-login.html';
    });
}
