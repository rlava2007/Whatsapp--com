
// DOM Elements
const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('login-form');
const bookingsList = document.getElementById('bookings-list');
const loginError = document.getElementById('login-error');
const filterBtns = document.querySelectorAll('.filter-btn');
const logoutBtn = document.getElementById('logout-btn');

let currentFilter = 'all';

// Check Auth State on Load
window.addEventListener('DOMContentLoaded', async () => {
    // Check local session
    const { data: { session } } = await window.supabaseClient.auth.getSession();
    if (session) {
        showDashboard();
    } else {
        showLogin();
    }
});

// Login Logic
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    loginError.textContent = '';

    try {
        const { data, error } = await window.supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;
        showDashboard();
    } catch (err) {
        loginError.textContent = err.message || 'Login failed';
    }
});

// Logout Logic
logoutBtn.addEventListener('click', async () => {
    await window.supabaseClient.auth.signOut();
    showLogin();
});

// UI Toggles
function showLogin() {
    loginSection.style.display = 'flex';
    dashboardSection.style.display = 'none';
}

function showDashboard() {
    loginSection.style.display = 'none';
    dashboardSection.style.display = 'block';
    fetchBookings();
}

// Fetch Bookings
async function fetchBookings() {
    bookingsList.innerHTML = '<tr><td colspan="8" style="padding: 1rem; text-align: center;">Loading...</td></tr>';

    try {
        let query = window.supabaseClient
            .from('bookings')
            .select('*')
            .order('created_at', { ascending: false });

        if (currentFilter !== 'all') {
            query = query.eq('status', currentFilter);
        }

        const { data: bookings, error } = await query;

        if (error) throw error;
        renderBookings(bookings);
    } catch (err) {
        console.error('Error fetching bookings:', err);
        bookingsList.innerHTML = `<tr><td colspan="8" style="padding: 1rem; text-align: center; color: red;">Error loading bookings: ${err.message}</td></tr>`;
    }
}

// Render Bookings (Table Rows)
function renderBookings(bookings) {
    if (!bookings || bookings.length === 0) {
        bookingsList.innerHTML = '<tr><td colspan="8" style="padding: 1rem; text-align: center;">No bookings found.</td></tr>';
        return;
    }

    bookingsList.innerHTML = bookings.map(booking => {
        const isApproved = booking.status === 'approved';
        const isPending = booking.status === 'pending';
        const isRejected = booking.status === 'rejected';

        // Date formatting
        const eventDate = new Date(booking.event_date).toLocaleDateString();

        // Status Badge Style
        let statusColor = '#3b82f6'; // blue for pending
        if (isApproved) statusColor = '#22c55e'; // green
        if (isRejected) statusColor = '#ef4444'; // red

        const statusBadge = `<span style="background-color: ${statusColor}20; color: ${statusColor}; padding: 0.25rem 0.6rem; border-radius: 99px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase;">${booking.status}</span>`;

        return `
            <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 1rem; color: #64748b; font-size: 0.875rem;">#${booking.id}</td>
                <td style="padding: 1rem; font-weight: 500; color: #0f172a;">${booking.name}</td>
                <td style="padding: 1rem; color: #64748b;">${booking.phone}</td>
                <td style="padding: 1rem; color: #64748b;">${booking.package_name}</td>
                <td style="padding: 1rem; color: #64748b; font-size: 0.875rem;">
                    <div>${eventDate}</div>
                    <div style="font-size: 0.75rem;">${booking.event_time}</div>
                </td>
                <td style="padding: 1rem; color: #64748b; max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${booking.location}">${booking.location}</td>
                <td style="padding: 1rem;">${statusBadge}</td>
                <td style="padding: 1rem;">
                    ${isPending ? `
                        <div style="display: flex; gap: 0.5rem;">
                            <button onclick="updateStatus('${booking.id}', 'approved')" style="padding: 0.35rem 0.75rem; background: #22c55e; color: white; border: none; border-radius: 0.375rem; cursor: pointer; font-size: 0.75rem;">Approve</button>
                            <button onclick="updateStatus('${booking.id}', 'rejected')" style="padding: 0.35rem 0.75rem; background: #ef4444; color: white; border: none; border-radius: 0.375rem; cursor: pointer; font-size: 0.75rem;">Reject</button>
                        </div>
                    ` : ''}
                    
                    ${isApproved ? `
                        <button onclick="sendWhatsApp('${booking.id}', '${booking.phone}', '${booking.name}', '${booking.package_name}', '${eventDate}', '${booking.event_time}', '${booking.location.replace(/'/g, "\\'")}', '${(booking.notes || '').replace(/'/g, "\\'")}')" 
                                style="padding: 0.35rem 0.75rem; background: #25D366; color: white; border: none; border-radius: 0.375rem; cursor: pointer; font-size: 0.75rem; display: flex; align-items: center; gap: 0.25rem;">
                            <i data-lucide="message-circle" style="width: 14px; height: 14px;"></i> WhatsApp
                        </button>
                    ` : ''}
                    
                    ${isRejected ? `<span style="color: #94a3b8; font-size: 0.875rem;">-</span>` : ''}
                </td>
            </tr>
        `;
    }).join('');

    // Re-initialize icons
    if (window.lucide) lucide.createIcons();
}

// Update Status
async function updateStatus(id, newStatus) {
    if (!confirm(`Are you sure you want to mark this booking as ${newStatus}?`)) return;

    try {
        const { error } = await window.supabaseClient
            .from('bookings')
            .update({
                status: newStatus,
                [newStatus === 'approved' ? 'approved_at' : 'rejected_at']: new Date()
            })
            .eq('id', id);

        if (error) throw error;

        // Refresh list
        fetchBookings();
    } catch (err) {
        alert('Error updating status: ' + err.message);
    }
}

// WhatsApp Integration
function sendWhatsApp(id, phone, name, packageName, date, time, location, notes) {
    // Format phone number (remove spaces, ensure country code)
    let formattedPhone = phone.replace(/\D/g, '');
    if (!formattedPhone.startsWith('91') && formattedPhone.length === 10) {
        formattedPhone = '91' + formattedPhone;
    }

    const message = `*Booking Confirmation* ✅\n\n` +
        `*ID:* #${id}\n` +
        `*Name:* ${name}\n` +
        `*Package:* ${packageName}\n` +
        `*Date:* ${date}\n` +
        `*Time:* ${time}\n` +
        `*Location:* ${location}\n` +
        `*Notes:* ${notes || 'None'}\n\n` +
        `Your booking has been approved!`;

    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank');
}

// Filter Logic
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update UI
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update Filter
        currentFilter = btn.dataset.filter;
        fetchBookings();
    });
});
