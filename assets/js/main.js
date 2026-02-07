
// DOM Elements
const packagesList = document.getElementById('packages-list');
const bookingModal = document.getElementById('booking-modal');
const closeModalBtn = document.getElementById('close-modal');
const bookingForm = document.getElementById('booking-form');
const successModal = document.getElementById('success-modal');
const modalPackageInfo = document.getElementById('modal-package-info');
const successWhatsAppBtn = document.getElementById('success-whatsapp-btn');

// Fetch Packages on Load
window.addEventListener('DOMContentLoaded', fetchPackages);

async function fetchPackages() {
    try {
        const { data: packages, error } = await window.supabaseClient
            .from('packages')
            .select('*')
            .order('price', { ascending: true });

        if (error) throw error;

        renderPackages(packages);
    } catch (err) {
        console.error('Error fetching packages:', err);
        packagesList.innerHTML = '<p>Failed to load packages. Please try again later.</p>';
    }
}

function renderPackages(packages) {
    if (!packages || packages.length === 0) {
        packagesList.innerHTML = '<p>No packages available at the moment.</p>';
        return;
    }

    packagesList.innerHTML = packages.map(pkg => `
        <div class="package-card">
            <img src="${pkg.image_url || 'https://via.placeholder.com/400x200'}" alt="${pkg.name}" class="package-img">
            <div class="package-content">
                <div class="package-header">
                    <h3 style="margin:0;">${pkg.name}</h3>
                    <span class="package-price">₹${pkg.price}</span>
                </div>
                <div class="package-description">
                    <p style="font-size: 0.9rem; margin-bottom: 0.5rem;">${pkg.duration}</p>
                    <p>${pkg.description}</p>
                </div>
                <button class="btn btn-primary" style="width: 100%;" onclick="openBookingModal('${pkg.id}', '${pkg.name}')">
                    Book Now
                </button>
            </div>
        </div>
    `).join('');
}

// Modal Logic
function openBookingModal(packageId, packageName) {
    document.getElementById('package-id').value = packageId;
    document.getElementById('package-name').value = packageName;
    modalPackageInfo.textContent = `Booking: ${packageName}`;
    bookingModal.classList.add('active');
}

closeModalBtn.addEventListener('click', () => {
    bookingModal.classList.remove('active');
});

window.addEventListener('click', (e) => {
    if (e.target === bookingModal) {
        bookingModal.classList.remove('active');
    }
});

// Form Submission
bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // 1. Generate Client-Side ID
    const bookingId = crypto.randomUUID();

    const formData = new FormData(bookingForm);
    const bookingData = Object.fromEntries(formData.entries());

    // Basic Validation
    if (!bookingData.name || !bookingData.phone || !bookingData.event_date) {
        alert('Please fill in all required fields.');
        return;
    }

    // 2. Prepare WhatsApp URL & Open Immediately (Directly, no blank page logic)
    const adminNumber = '919445104205';
    const message = `*New Booking Request* 📅\n\n` +
        `*Booking ID:* ${bookingId}\n` +
        `*Name:* ${bookingData.name}\n` +
        `*Phone:* ${bookingData.phone}\n` +
        `*Package:* ${bookingData.package_name}\n` +
        `*Date:* ${bookingData.event_date}\n` +
        `*Time:* ${bookingData.event_time}\n` +
        `*Location:* ${bookingData.location}\n` +
        `*Notes:* ${bookingData.notes || 'None'}\n\n` +
        `Please confirm my booking.`;

    const whatsappUrl = `https://wa.me/${adminNumber}?text=${encodeURIComponent(message)}`;

    // Open immediately
    window.open(whatsappUrl, '_blank');

    // 3. Update Modal & Show Success
    if (successWhatsAppBtn) successWhatsAppBtn.href = whatsappUrl;

    bookingModal.classList.remove('active');
    successModal.classList.add('active');

    // 4. Background Save
    bookingData.id = bookingId;
    bookingData.status = 'pending';

    try {
        await window.supabaseClient
            .from('bookings')
            .insert([bookingData]);

        // Done
    } catch (err) {
        console.error('Error saving booking:', err);
    }
});
