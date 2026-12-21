
const API_URL = "http://localhost:5000/api";

let events = [];

const eventList = document.getElementById("event-list");
const eventSelect = document.getElementById("event-select");
const form = document.getElementById("registration-form");
const message = document.getElementById("message");

const confirmationSection =
    document.getElementById("confirmation-section");

const receiptDetails =
    document.getElementById("receipt-details");

// Format event date
function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

// Format event time
function formatTime(time) {
    const parts = time.split(":");
    let hours = Number(parts[0]);
    const minutes = parts[1];

    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;

    return `${hours}:${minutes} ${period}`;
}

// Load events from SQL Server
async function loadEvents() {
    try {
        const response = await fetch(`${API_URL}/events`);

        if (!response.ok) {
            throw new Error("Could not load events.");
        }

        events = await response.json();

        displayEvents();
        updateDropdown();

    } catch (error) {
        eventList.textContent =
            "Unable to load events. Please check the backend server.";
        console.error(error);
    }
}

// Display events
function displayEvents() {
    eventList.innerHTML = "";

    events.forEach(event => {
        const card = document.createElement("div");
        card.className = "event-card";

        const heading = document.createElement("h3");
        heading.textContent = event.EventName;

        const info = document.createElement("div");

        const details = [
            `Date: ${formatDate(event.EventDate)}`,
            `Time: ${formatTime(event.EventTime)}`,
            `Venue: ${event.Venue}`,
            `Organizer: ${event.Organizer}`,
            `Available Seats: ${event.AvailableSeats}`
        ];

        details.forEach(item => {
            const p = document.createElement("p");
            p.textContent = item;
            info.appendChild(p);
        });

        const button = document.createElement("button");
        button.className = "btn";
        button.textContent = "View Details";

        button.addEventListener("click", () => {
            showDetails(event.EventID);
        });

        card.append(heading, info, button);
        eventList.appendChild(card);
    });
}

// Fill event dropdown
function updateDropdown() {
    eventSelect.innerHTML =
        '<option value="">Choose an event</option>';

    events.forEach(event => {
        const option = document.createElement("option");

        option.value = event.EventID;
        option.textContent =
            `${event.EventName} (${event.AvailableSeats} seats available)`;

        if (event.AvailableSeats <= 0) {
            option.disabled = true;
            option.textContent += " - Full";
        }

        eventSelect.appendChild(option);
    });
}

// Show event details
function showDetails(id) {
    const event = events.find(item => item.EventID === id);

    if (!event) return;

    document.getElementById("event-details").innerHTML = `
        <h2>${event.EventName}</h2>
        <p><b>Date:</b> ${formatDate(event.EventDate)}</p>
        <p><b>Time:</b> ${formatTime(event.EventTime)}</p>
        <p><b>Venue:</b> ${event.Venue}</p>
        <p><b>Description:</b> ${event.Description}</p>
        <p><b>Organizer:</b> ${event.Organizer}</p>
        <p><b>Available Seats:</b> ${event.AvailableSeats}</p>
        <button class="btn" id="modal-register"
            ${event.AvailableSeats <= 0 ? "disabled" : ""}>
            Register Now
        </button>
    `;

    document.getElementById("event-modal").style.display = "flex";

    const registerButton =
        document.getElementById("modal-register");

    registerButton.addEventListener("click", () => {
        eventSelect.value = String(event.EventID);

        document.getElementById("event-modal").style.display = "none";

        document.getElementById("register").scrollIntoView({
            behavior: "smooth"
        });
    });
}

// Close popup
document.getElementById("close-modal").addEventListener("click", () => {
    document.getElementById("event-modal").style.display = "none";
});

// Close popup by clicking outside
document.getElementById("event-modal").addEventListener("click", (e) => {
    if (e.target.id === "event-modal") {
        document.getElementById("event-modal").style.display = "none";
    }
});

// Display registration receipt
function showConfirmation(registrationID, name, email, mobile, college, event) {

    receiptDetails.innerHTML = "";

    const receiptData = [
        ["Registration ID", registrationID],
        ["Student Name", name],
        ["Email Address", email],
        ["Mobile Number", mobile],
        ["College / Organization", college],
        ["Event Name", event.EventName],
        ["Event Date", formatDate(event.EventDate)],
        ["Event Time", formatTime(event.EventTime)],
        ["Venue", event.Venue],
        ["Status", "Successfully Registered"]
    ];

    receiptData.forEach(item => {
        const row = document.createElement("p");

        const label = document.createElement("strong");
        label.textContent = item[0] + ": ";

        const value = document.createElement("span");
        value.textContent = item[1];

        row.append(label, value);
        receiptDetails.appendChild(row);
    });

    confirmationSection.style.display = "block";

    confirmationSection.scrollIntoView({
        behavior: "smooth"
    });
}

// Registration form
form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const mobile = document.getElementById("mobile").value.trim();
    const college = document.getElementById("college").value.trim();
    const selectedId = Number(eventSelect.value);

    const selectedEvent = events.find(
        event => event.EventID === selectedId
    );

    message.className = "error";

    if (name.length < 2 || !/^[A-Za-z][A-Za-z .'-]*$/.test(name)) {
        message.textContent = "Please enter a valid name.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = "Please enter a valid email address.";
        return;
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
        message.textContent = "Please enter a valid 10-digit Indian mobile number.";
        return;
    }

    if (college.length < 2) {
        message.textContent = "Please enter your college or organization.";
        return;
    }

    if (!selectedEvent) {
        message.textContent = "Please select an event.";
        return;
    }

    if (selectedEvent.AvailableSeats <= 0) {
        message.textContent = "Sorry, no seats are available.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/registrations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                EventID: selectedId,
                Name: name,
                Email: email,
                Mobile: mobile,
                College: college
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Registration failed.");
        }

        message.className = "success";
        message.textContent = "Registration successful!";

        // Display confirmation receipt
        showConfirmation(
            result.RegistrationID,
            name,
            email,
            mobile,
            college,
            selectedEvent
        );

        form.reset();

        // Reload latest seat information
        await loadEvents();

    } catch (error) {
        message.className = "error";
        message.textContent = error.message;
    }
});

// Print receipt
document.getElementById("print-receipt").addEventListener("click", () => {
    window.print();
});

// Load events when website opens
loadEvents();
