(() => {
  const AUTH_KEY = 'bookit_admin_auth';

  const state = {
    accessToken: null,
    refreshToken: null,
    profile: null,
    users: [],
    hotels: [],
    bookings: [],
  };

  const elements = {
    loginView: document.getElementById('login-view'),
    dashboardView: document.getElementById('dashboard-view'),
    loginForm: document.getElementById('login-form'),
    emailInput: document.getElementById('email'),
    passwordInput: document.getElementById('password'),
    adminName: document.getElementById('admin-name'),
    adminEmail: document.getElementById('admin-email'),
    refreshAllButton: document.getElementById('refresh-all'),
    logoutButton: document.getElementById('logout'),
    tabButtons: Array.from(document.querySelectorAll('.tab')),
    tabContents: Array.from(document.querySelectorAll('.tab-content')),
    usersTable: document.getElementById('users-table'),
    hotelsTable: document.getElementById('hotels-table'),
    bookingsTable: document.getElementById('bookings-table'),
    createHotelForm: document.getElementById('create-hotel-form'),
    hotelName: document.getElementById('hotel-name'),
    hotelCity: document.getElementById('hotel-city'),
    hotelAddress: document.getElementById('hotel-address'),
    hotelPrice: document.getElementById('hotel-price'),
    hotelDescription: document.getElementById('hotel-description'),
    message: document.getElementById('message'),
  };

  let messageTimer = null;

  init();

  function init() {
    bindEvents();
    restoreAuth();
    if (state.accessToken) {
      bootstrapSession();
    } else {
      showLogin();
    }
  }

  function bindEvents() {
    elements.loginForm.addEventListener('submit', onLoginSubmit);
    elements.refreshAllButton.addEventListener('click', () => {
      refreshAll();
    });
    elements.logoutButton.addEventListener('click', () => {
      logout('Logged out');
    });

    elements.tabButtons.forEach((button) => {
      button.addEventListener('click', () => {
        setActiveTab(button.dataset.tab || 'users');
      });
    });

    elements.usersTable.addEventListener('click', onUsersTableClick);
    elements.hotelsTable.addEventListener('click', onHotelsTableClick);
    elements.bookingsTable.addEventListener('click', onBookingsTableClick);
    elements.bookingsTable.addEventListener('change', onBookingsTableChange);

    elements.createHotelForm.addEventListener('submit', onCreateHotelSubmit);
  }

  function restoreAuth() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw);
      state.accessToken = parsed.accessToken || null;
      state.refreshToken = parsed.refreshToken || null;
    } catch {
      clearAuth();
    }
  }

  function persistAuth() {
    localStorage.setItem(
      AUTH_KEY,
      JSON.stringify({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    );
  }

  function clearAuth() {
    state.accessToken = null;
    state.refreshToken = null;
    state.profile = null;
    localStorage.removeItem(AUTH_KEY);
  }

  async function bootstrapSession() {
    try {
      await loadProfile();
      ensureAdmin();
      showDashboard();
      await refreshAll();
    } catch (error) {
      clearAuth();
      showLogin();
      showMessage(error.message || 'Session expired. Please login again.', true);
    }
  }

  async function onLoginSubmit(event) {
    event.preventDefault();

    const email = elements.emailInput.value.trim();
    const password = elements.passwordInput.value;

    if (!isValidEmail(email)) {
      showMessage('Введите корректный email.', true);
      return;
    }

    if (password.length < 6) {
      showMessage('Пароль должен быть минимум 6 символов.', true);
      return;
    }

    try {
      const tokens = await api('/auth/login', {
        method: 'POST',
        auth: false,
        body: { email, password },
      });

      state.accessToken = tokens.accessToken;
      state.refreshToken = tokens.refreshToken;
      persistAuth();
      await bootstrapSession();
      elements.passwordInput.value = '';
      showMessage('Вход выполнен.');
    } catch (error) {
      console.error('Admin login failed:', error);
      showMessage(mapLoginError(error), true);
    }
  }

  async function onCreateHotelSubmit(event) {
    event.preventDefault();

    const name = elements.hotelName.value.trim();
    const city = elements.hotelCity.value.trim();
    const address = elements.hotelAddress.value.trim();
    const description = elements.hotelDescription.value.trim();
    const price = Number(elements.hotelPrice.value);

    if (!name) {
      showMessage('Hotel name is required.', true);
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      showMessage('Price must be a valid number.', true);
      return;
    }

    try {
      await api('/hotels', {
        method: 'POST',
        body: {
          name,
          city,
          address,
          description,
          pricePerNight: price,
          published: true,
        },
      });
      elements.createHotelForm.reset();
      showMessage('Hotel added.');
      await loadHotels();
    } catch (error) {
      showMessage(error.message || 'Could not add hotel.', true);
    }
  }

  async function loadProfile() {
    state.profile = await api('/user/profile');
  }

  function ensureAdmin() {
    if (!state.profile || state.profile.role !== 'admin') {
      throw new Error('Admin access is required.');
    }
  }

  function showLogin() {
    elements.loginView.classList.remove('hidden');
    elements.dashboardView.classList.add('hidden');
  }

  function showDashboard() {
    elements.loginView.classList.add('hidden');
    elements.dashboardView.classList.remove('hidden');

    const name = state.profile && state.profile.name ? state.profile.name : 'Admin';
    elements.adminName.textContent = `${name} Dashboard`;
    elements.adminEmail.textContent = state.profile && state.profile.email ? state.profile.email : '';
  }

  function logout(message) {
    clearAuth();
    showLogin();
    setActiveTab('users');
    if (message) {
      showMessage(message);
    }
  }

  async function refreshAll() {
    try {
      await Promise.all([loadUsers(), loadHotels(), loadBookings()]);
      showMessage('Data refreshed.');
    } catch (error) {
      showMessage(error.message || 'Failed to refresh data.', true);
    }
  }

  async function loadUsers() {
    state.users = await api('/user/admin/users');
    renderUsers();
  }

  async function loadHotels() {
    state.hotels = await api('/hotels/admin/list');
    renderHotels();
  }

  async function loadBookings() {
    state.bookings = await api('/bookings/admin/list');
    renderBookings();
  }

  function renderUsers() {
    if (!state.users.length) {
      elements.usersTable.innerHTML = '<p>No users found.</p>';
      return;
    }

    const rows = state.users
      .map((user) => {
        const role = String(user.role || 'user');
        const blocked = user.blocked === true;
        return `
          <tr>
            <td>${escapeHtml(user.id)}</td>
            <td>${escapeHtml(user.name)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>${escapeHtml(role)}</td>
            <td>${blocked ? 'blocked' : 'active'}</td>
            <td>
              <div class="row-actions">
                <button data-action="toggle-role" data-id="${escapeHtml(user.id)}" class="ghost">
                  ${role === 'admin' ? 'Make user' : 'Make admin'}
                </button>
                <button data-action="toggle-blocked" data-id="${escapeHtml(user.id)}" class="${
                  blocked ? 'secondary' : 'danger'
                }">
                  ${blocked ? 'Unblock' : 'Block'}
                </button>
                <button data-action="edit-user" data-id="${escapeHtml(user.id)}" class="link">Edit</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    elements.usersTable.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function renderHotels() {
    if (!state.hotels.length) {
      elements.hotelsTable.innerHTML = '<p>No hotels found.</p>';
      return;
    }

    const rows = state.hotels
      .map((hotel) => {
        const published = hotel.published === true;
        const price = Number(hotel.pricePerNight || 0).toFixed(2);
        return `
          <tr>
            <td>${escapeHtml(hotel.id)}</td>
            <td>${escapeHtml(hotel.name)}</td>
            <td>${escapeHtml(hotel.city || '-')}</td>
            <td>${escapeHtml(price)}</td>
            <td>${published ? 'yes' : 'no'}</td>
            <td>
              <div class="row-actions">
                <button data-action="toggle-published" data-id="${escapeHtml(hotel.id)}" class="ghost">
                  ${published ? 'Unpublish' : 'Publish'}
                </button>
                <button data-action="edit-hotel" data-id="${escapeHtml(hotel.id)}" class="link">Edit</button>
                <button data-action="delete-hotel" data-id="${escapeHtml(hotel.id)}" class="danger">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join('');

    elements.hotelsTable.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>City</th>
            <th>Price</th>
            <th>Published</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  function renderBookings() {
    if (!state.bookings.length) {
      elements.bookingsTable.innerHTML = '<p>No bookings found.</p>';
      return;
    }

    const rows = state.bookings
      .map((booking) => {
        const status = String(booking.status || 'booked');
        const hotelName = booking.hotel && booking.hotel.name ? booking.hotel.name : 'Unknown hotel';
        const userEmail = booking.user && booking.user.email ? booking.user.email : 'Unknown user';

        return `
          <tr>
            <td>${escapeHtml(booking.id)}</td>
            <td>${escapeHtml(hotelName)}</td>
            <td>${escapeHtml(userEmail)}</td>
            <td>${escapeHtml(booking.checkInDate)} to ${escapeHtml(booking.checkOutDate)}</td>
            <td>
              <span class="status-badge status-${escapeHtml(status)}">${escapeHtml(status)}</span>
            </td>
            <td>
              <select data-booking-id="${escapeHtml(booking.id)}">
                <option value="booked" ${status === 'booked' ? 'selected' : ''}>booked</option>
                <option value="completed" ${status === 'completed' ? 'selected' : ''}>completed</option>
                <option value="canceled" ${status === 'canceled' ? 'selected' : ''}>canceled</option>
              </select>
            </td>
            <td>
              <button data-action="view-booking" data-id="${escapeHtml(booking.id)}" class="ghost">View</button>
            </td>
          </tr>
        `;
      })
      .join('');

    elements.bookingsTable.innerHTML = `
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Hotel</th>
            <th>User</th>
            <th>Dates</th>
            <th>Status</th>
            <th>Change</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }

  async function onUsersTableClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) {
      return;
    }

    const userId = Number(button.dataset.id);
    const action = button.dataset.action;
    const user = state.users.find((item) => Number(item.id) === userId);
    if (!user) {
      return;
    }

    try {
      if (action === 'toggle-role') {
        const nextRole = user.role === 'admin' ? 'user' : 'admin';
        await api(`/user/admin/users/${userId}`, {
          method: 'PUT',
          body: { role: nextRole },
        });
        showMessage('User role updated.');
      } else if (action === 'toggle-blocked') {
        await api(`/user/admin/users/${userId}`, {
          method: 'PUT',
          body: { blocked: !user.blocked },
        });
        showMessage('User status updated.');
      } else if (action === 'edit-user') {
        const nextName = prompt('Name', String(user.name || ''));
        if (nextName === null) {
          return;
        }
        const nextEmail = prompt('Email', String(user.email || ''));
        if (nextEmail === null) {
          return;
        }
        await api(`/user/admin/users/${userId}`, {
          method: 'PUT',
          body: {
            name: nextName.trim(),
            email: nextEmail.trim(),
          },
        });
        showMessage('User updated.');
      }
      await loadUsers();
    } catch (error) {
      showMessage(error.message || 'User action failed.', true);
    }
  }

  async function onHotelsTableClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) {
      return;
    }

    const hotelId = Number(button.dataset.id);
    const action = button.dataset.action;
    const hotel = state.hotels.find((item) => Number(item.id) === hotelId);
    if (!hotel) {
      return;
    }

    try {
      if (action === 'toggle-published') {
        await api(`/hotels/admin/${hotelId}`, {
          method: 'PUT',
          body: { published: !hotel.published },
        });
        showMessage('Hotel visibility updated.');
      } else if (action === 'edit-hotel') {
        const nextName = prompt('Name', String(hotel.name || ''));
        if (nextName === null) {
          return;
        }
        const nextCity = prompt('City', String(hotel.city || ''));
        if (nextCity === null) {
          return;
        }
        const nextAddress = prompt('Address', String(hotel.address || ''));
        if (nextAddress === null) {
          return;
        }
        const nextDescription = prompt('Description', String(hotel.description || ''));
        if (nextDescription === null) {
          return;
        }
        const nextPriceRaw = prompt('Price per night', String(hotel.pricePerNight || '0'));
        if (nextPriceRaw === null) {
          return;
        }
        const nextPrice = Number(nextPriceRaw);
        if (!Number.isFinite(nextPrice) || nextPrice < 0) {
          showMessage('Price must be a valid number.', true);
          return;
        }

        await api(`/hotels/admin/${hotelId}`, {
          method: 'PUT',
          body: {
            name: nextName.trim(),
            city: nextCity.trim(),
            address: nextAddress.trim(),
            description: nextDescription.trim(),
            pricePerNight: nextPrice,
          },
        });
        showMessage('Hotel updated.');
      } else if (action === 'delete-hotel') {
        const approved = window.confirm(`Delete hotel \"${hotel.name}\"?`);
        if (!approved) {
          return;
        }
        await api(`/hotels/admin/${hotelId}`, {
          method: 'DELETE',
        });
        showMessage('Hotel deleted.');
      }
      await loadHotels();
    } catch (error) {
      showMessage(error.message || 'Hotel action failed.', true);
    }
  }

  function onBookingsTableClick(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    if (action !== 'view-booking') {
      return;
    }

    const bookingId = Number(button.dataset.id);
    const booking = state.bookings.find((item) => Number(item.id) === bookingId);
    if (!booking) {
      return;
    }

    const hotel = booking.hotel || {};
    const user = booking.user || {};
    const lines = [
      `Booking #${booking.id}`,
      `Hotel: ${hotel.name || '-'}`,
      `City: ${hotel.city || '-'}`,
      `Guest: ${user.email || '-'}`,
      `Check-in date: ${booking.checkInDate || '-'}`,
      `Check-out date: ${booking.checkOutDate || '-'}`,
      `Check-in time: ${booking.checkInTime || '-'}`,
      `Status: ${booking.status || '-'}`,
      `Created: ${formatDate(booking.createdAt)}`,
    ];

    window.alert(lines.join('\n'));
  }

  async function onBookingsTableChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLSelectElement) || !target.dataset.bookingId) {
      return;
    }

    const bookingId = Number(target.dataset.bookingId);
    const nextStatus = target.value;

    try {
      await api(`/bookings/admin/${bookingId}/status`, {
        method: 'PUT',
        body: { status: nextStatus },
      });
      showMessage('Booking status updated.');
      await loadBookings();
    } catch (error) {
      showMessage(error.message || 'Failed to update booking.', true);
    }
  }

  function setActiveTab(tab) {
    elements.tabButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.tab === tab);
    });

    elements.tabContents.forEach((content) => {
      content.classList.toggle('active', content.id === `tab-${tab}`);
    });
  }

  async function api(path, options = {}) {
    const method = options.method || 'GET';
    const auth = options.auth !== false;
    const headers = { 'Content-Type': 'application/json' };

    if (auth && state.accessToken) {
      headers.Authorization = `Bearer ${state.accessToken}`;
    }

    let response;
    try {
      response = await fetch(path, {
        method,
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
      });
    } catch {
      const error = new Error('Network unavailable');
      error.status = 0;
      throw error;
    }

    const raw = await response.text();
    let data = null;

    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        data = raw;
      }
    }

    if (!response.ok) {
      const error = new Error(extractErrorMessage(data, response.status));
      error.status = response.status;

      if (auth && response.status === 401) {
        clearAuth();
        showLogin();
      }

      throw error;
    }

    return data;
  }

  function mapLoginError(error) {
    const message = String((error && error.message) || '').toLowerCase();

    if (message.includes('network unavailable') || message.includes('failed to fetch')) {
      return 'Сервер недоступен. Проверьте backend и сеть.';
    }
    if (message.includes('invalid password')) {
      return 'Неверный пароль.';
    }
    if (message.includes('email not found')) {
      return 'Пользователь с таким email не найден.';
    }
    if (message.includes('user is blocked')) {
      return 'Этот аккаунт заблокирован.';
    }
    if (message.includes('admin access is required')) {
      return 'Вход только для администратора.';
    }
    if (error && error.status === 401) {
      return 'Неверный email или пароль.';
    }

    return 'Ошибка входа. Попробуйте еще раз.';
  }

  function extractErrorMessage(payload, status) {
    if (payload == null) {
      return `Request failed (${status}).`;
    }

    if (typeof payload === 'string') {
      return payload;
    }

    if (Array.isArray(payload.message)) {
      return payload.message.join(', ');
    }

    if (typeof payload.message === 'string') {
      return payload.message;
    }

    if (typeof payload.error === 'string') {
      return payload.error;
    }

    return `Request failed (${status}).`;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function formatDate(value) {
    if (!value) {
      return '-';
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return String(value);
    }
    return parsed.toLocaleString();
  }

  function showMessage(text, isError = false) {
    if (!text) {
      return;
    }

    elements.message.textContent = text;
    elements.message.classList.remove('hidden', 'error');
    if (isError) {
      elements.message.classList.add('error');
    }

    if (messageTimer) {
      window.clearTimeout(messageTimer);
    }

    messageTimer = window.setTimeout(() => {
      elements.message.classList.add('hidden');
    }, 4200);
  }
})();
