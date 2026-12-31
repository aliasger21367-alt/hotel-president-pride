/* Complete Hotel Owner Admin Portal: Availability, Rooms, Photos, Bookings, Food Menu/Orders, Full Site Editor, Theme Colors, Publish & Backup */
(function (global) {
  'use strict';

  var A = global.HotelApp;
  var activeTab = 'overview';
  var bookingFilter = 'all';
  var unlocked = false;

  var TABS = [
    { id: 'overview', label: '📊 Dashboard' },
    { id: 'rooms', label: '🛏 Rooms & Photos' },
    { id: 'bookings', label: '📅 Bookings' },
    { id: 'food', label: '🍽 Food Menu' },
    { id: 'orders', label: '🛎 Food Orders' },
    { id: 'website', label: '✏️ Website Editor' },
    { id: 'theme', label: '🎨 Colors & Style' },
    { id: 'extras', label: '⭐ Amenities & Reviews' },
    { id: 'publish', label: '🚀 Publish & Backup' }
  ];

  function openLoginOrAdmin() {
    if (unlocked) {
      renderAdmin();
      A.showModal('ownerAdminModal');
      return;
    }
    document.getElementById('ownerPinInput').value = '';
    document.getElementById('ownerLoginError').classList.add('hidden');
    A.showModal('ownerLoginModal');
    setTimeout(function () {
      var inp = document.getElementById('ownerPinInput');
      if (inp) inp.focus();
    }, 60);
  }

  function renderSidebar() {
    var st = A.getState();
    var pendingBk = st.bookings.filter(function (b) { return b.status === 'pending_verification'; }).length;
    var activeFd = st.foodOrders.filter(function (o) { return o.status === 'new' || o.status === 'preparing'; }).length;
    document.getElementById('adminSidebar').innerHTML = TABS.map(function (t) {
      var badge = '';
      if (t.id === 'bookings' && pendingBk) badge = ' <span style="margin-left:auto;background:#D97724;color:#fff;font-size:0.7rem;padding:1px 7px;border-radius:99px;">' + pendingBk + '</span>';
      if (t.id === 'orders' && activeFd) badge = ' <span style="margin-left:auto;background:#16A34A;color:#fff;font-size:0.7rem;padding:1px 7px;border-radius:99px;">' + activeFd + '</span>';
      return '<button type="button" class="admin-nav-btn' + (activeTab === t.id ? ' active' : '') + '" data-admin-tab="' + t.id + '">' + t.label + badge + '</button>';
    }).join('');
  }

  function renderAdmin() {
    renderSidebar();
    var main = document.getElementById('adminMain');
    var st = A.getState();
    if (activeTab === 'overview') renderOverview(main, st);
    else if (activeTab === 'rooms') renderRoomsTab(main, st);
    else if (activeTab === 'bookings') renderBookingsTab(main, st);
    else if (activeTab === 'food') renderFoodTab(main, st);
    else if (activeTab === 'orders') renderOrdersTab(main, st);
    else if (activeTab === 'website') renderWebsiteTab(main, st);
    else if (activeTab === 'theme') renderThemeTab(main, st);
    else if (activeTab === 'extras') renderExtrasTab(main, st);
    else if (activeTab === 'publish') renderPublishTab(main, st);
  }

  /* ---------------- 1. Overview ---------------- */
  function renderOverview(el, st) {
    var liveRooms = st.rooms.filter(function (r) { return r.available; }).length;
    var activeBookings = st.bookings.filter(function (b) { return b.status !== 'cancelled'; });
    var collected = activeBookings.reduce(function (s, b) {
      return s + (Number(b.paidAmount) || 0) + (b.balancePaid && b.paymentPlan !== 'full' ? Number(b.balanceDue) || 0 : 0);
    }, 0);
    var pendingBal = activeBookings.reduce(function (s, b) {
      return s + (b.balancePaid ? 0 : Number(b.balanceDue) || 0);
    }, 0);
    var openFood = st.foodOrders.filter(function (o) { return o.status !== 'delivered' && o.status !== 'cancelled'; }).length;

    el.innerHTML =
      '<div class="flex-between mb-2"><div><h3 style="margin:0; font-family:var(--font-serif); color:var(--primary-dark);">Welcome, Hotel Owner</h3><p class="text-sm text-muted" style="margin:0;">Manage rooms, photos, bookings, food orders, and website content anytime.</p></div></div>' +
      '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">Available Rooms</div><div class="kpi-val">' + liveRooms + ' / ' + st.rooms.length + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Total Bookings</div><div class="kpi-val">' + activeBookings.length + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Collected Online</div><div class="kpi-val">' + A.fmtMoney(collected) + '</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Pending Check-in Due</div><div class="kpi-val">' + A.fmtMoney(pendingBal) + '</div></div>' +
      '</div>' +
      '<div class="admin-panel-card">' +
        '<h4 style="margin:0 0 0.7rem;">Quick Actions</h4>' +
        '<div class="flex-gap">' +
          '<button type="button" class="btn btn-primary btn-sm" data-goto-tab="rooms">Toggle Room Availability / Photos</button>' +
          '<button type="button" class="btn btn-accent btn-sm" data-goto-tab="food">Edit Food Menu</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-goto-tab="website">Edit Hotel Name &amp; Number (' + A.esc(st.settings.phone) + ')</button>' +
          '<button type="button" class="btn btn-outline btn-sm" data-goto-tab="orders">Active Food Orders (' + openFood + ')</button>' +
        '</div>' +
      '</div>' +
      '<div class="admin-panel-card">' +
        '<h4 style="margin:0 0 0.6rem;">Recent Room Bookings</h4>' +
        (st.bookings.slice(0, 4).map(function (b) {
          return '<div class="admin-item-row">' +
            '<div><strong>' + A.esc(b.guestName) + '</strong> <span class="status-badge badge-' + (b.status === 'pending_verification' ? 'pending' : b.status) + '">' + A.esc(b.status.replace('_', ' ')) + '</span>' +
            '<div class="text-xs text-muted">' + A.esc(b.roomName) + ' · ' + A.fmtDate(b.checkIn) + ' → ' + A.fmtDate(b.checkOut) + ' · Phone: ' + A.esc(b.guestPhone) + '</div></div>' +
            '<div style="text-align:right;"><strong style="color:var(--primary-dark);">Paid ' + A.fmtMoney(b.paidAmount) + '</strong><div class="text-xs text-muted">Due: ' + A.fmtMoney(b.balancePaid ? 0 : b.balanceDue) + '</div></div>' +
          '</div>';
        }).join('') || '<p class="text-sm text-muted">No bookings yet.</p>') +
      '</div>' +
      '<div class="alert-box alert-info" style="margin-bottom:0;">' +
        '<strong>Booking Alert Number:</strong> ' + A.esc(st.settings.phone) + ' (UPI: <strong>' + A.esc(st.settings.upiId) + '</strong>). Remember: this website works completely without a paid server — guests send instant WhatsApp/SMS alerts to your mobile number. For automatic silent SMS even without tapping Send, add a Zapier/Make/Fast2SMS webhook URL inside <strong>Website Editor</strong>.' +
      '</div>';

    el.querySelectorAll('[data-goto-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-goto-tab');
        renderAdmin();
      });
    });
  }

  /* ---------------- 2. Rooms & Photos ---------------- */
  function renderRoomsTab(el, st) {
    el.innerHTML =
      '<div class="flex-between mb-2"><div><h3 style="margin:0; font-family:var(--font-serif); color:var(--primary-dark);">Rooms &amp; Availability</h3><p class="text-sm text-muted" style="margin:0;">Switch any room Available / Unavailable instantly, update prices, or upload new photos.</p></div>' +
      '<button type="button" id="addRoomBtn" class="btn btn-accent btn-sm">+ Add New Room</button></div>' +
      '<div class="admin-panel-card">' +
      st.rooms.map(function (r) {
        var cover = HotelStorage.resolveImageSrc((r.images && r.images[0]) || '');
        return '<div class="admin-item-row">' +
          '<div style="display:flex; gap:0.9rem; align-items:center; flex:1; min-width:220px;">' +
            '<img class="admin-thumb" src="' + A.esc(cover) + '" alt="' + A.esc(r.name) + '" />' +
            '<div>' +
              '<strong>' + A.esc(r.name) + '</strong> <span class="text-xs text-muted">(' + A.esc(r.category) + ')</span>' +
              '<div class="text-xs text-muted">' + A.fmtMoney(r.pricePerNight) + '/night · Max ' + r.maxGuests + ' guests · ' + r.unitsAvailable + ' unit(s) · ' + ((r.images && r.images.length) || 0) + ' photo(s)</div>' +
            '</div>' +
          '</div>' +
          '<div class="flex-gap">' +
            '<label class="switch" title="Toggle Room Availability">' +
              '<input type="checkbox" data-toggle-room="' + A.esc(r.id) + '"' + (r.available ? ' checked' : '') + ' />' +
              '<span style="color:' + (r.available ? 'var(--success)' : 'var(--danger)') + ';">' + (r.available ? 'Available' : 'Unavailable') + '</span>' +
            '</label>' +
            '<button type="button" class="btn btn-outline btn-sm" data-edit-room="' + A.esc(r.id) + '">Edit / Photos</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-room="' + A.esc(r.id) + '">Delete</button>' +
          '</div>' +
        '</div>';
      }).join('') +
      '</div>';

    document.getElementById('addRoomBtn').addEventListener('click', function () {
      openRoomEditor({
        id: A.genId('room'),
        name: '',
        category: 'Deluxe',
        tagline: '',
        description: '',
        pricePerNight: 4000,
        originalPrice: 4800,
        maxGuests: 2,
        sizeSqFt: 320,
        bedType: '1 King Bed',
        viewType: 'Garden View',
        unitsAvailable: 2,
        available: true,
        badge: '',
        amenities: ['AC', 'Free Wi-Fi', 'Smart TV', 'Room Service'],
        images: ['images/room-deluxe.jpg']
      }, true);
    });
    el.querySelectorAll('[data-toggle-room]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        var id = chk.getAttribute('data-toggle-room');
        var room = st.rooms.find(function (x) { return x.id === id; });
        if (room) {
          room.available = chk.checked;
          A.saveAndRender();
          renderAdmin();
          A.toast(room.name + ' marked ' + (room.available ? 'AVAILABLE' : 'UNAVAILABLE') + '.');
        }
      });
    });
    el.querySelectorAll('[data-edit-room]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var r = st.rooms.find(function (x) { return x.id === btn.getAttribute('data-edit-room'); });
        if (r) openRoomEditor(HotelStorage.deepClone(r), false);
      });
    });
    el.querySelectorAll('[data-del-room]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Delete this room from your website?')) return;
        var id = btn.getAttribute('data-del-room');
        st.rooms = st.rooms.filter(function (x) { return x.id !== id; });
        A.saveAndRender();
        renderAdmin();
        A.toast('Room deleted.');
      });
    });
  }

  function openRoomEditor(draft, isNew) {
    var st = A.getState();
    document.getElementById('editorSubTitle').textContent = isNew ? 'Add New Room' : 'Edit Room: ' + draft.name;

    function draw() {
      var photosHtml = (draft.images || []).map(function (ref, idx) {
        return '<div class="photo-chip">' +
          '<img src="' + A.esc(HotelStorage.resolveImageSrc(ref)) + '" alt="Room photo" />' +
          '<button type="button" data-rm-photo="' + idx + '" title="Remove">×</button>' +
        '</div>';
      }).join('');

      document.getElementById('editorSubBody').innerHTML =
        '<div class="form-grid-2 mb-2">' +
          '<div class="field-group"><label class="field-label">Room Name *</label><input id="edRName" class="input" value="' + A.esc(draft.name) + '" placeholder="e.g. Ocean View Suite" /></div>' +
          '<div class="field-group"><label class="field-label">Category</label><input id="edRCat" class="input" value="' + A.esc(draft.category) + '" placeholder="Deluxe / Suite / Villa / Classic" /></div>' +
          '<div class="field-group"><label class="field-label">Price Per Night (' + A.esc(st.settings.currencySymbol) + ') *</label><input id="edRPrice" type="number" class="input" value="' + A.esc(draft.pricePerNight) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Strikethrough Old Price</label><input id="edROldPrice" type="number" class="input" value="' + A.esc(draft.originalPrice || '') + '" /></div>' +
          '<div class="field-group"><label class="field-label">Max Guests</label><input id="edRGuests" type="number" min="1" class="input" value="' + A.esc(draft.maxGuests) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Number of Units (Rooms of this type)</label><input id="edRUnits" type="number" min="1" class="input" value="' + A.esc(draft.unitsAvailable) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Room Size (sq.ft)</label><input id="edRSize" type="number" class="input" value="' + A.esc(draft.sizeSqFt) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Bed Type</label><input id="edRBed" class="input" value="' + A.esc(draft.bedType) + '" /></div>' +
          '<div class="field-group"><label class="field-label">View Type</label><input id="edRView" class="input" value="' + A.esc(draft.viewType) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Badge Label (optional)</label><input id="edRBadge" class="input" value="' + A.esc(draft.badge || '') + '" placeholder="Most Popular / New" /></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Short Tagline</label><input id="edRTag" class="input" value="' + A.esc(draft.tagline) + '" /></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Full Description</label><textarea id="edRDesc" class="textarea">' + A.esc(draft.description) + '</textarea></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Amenities (comma separated)</label><input id="edRAm" class="input" value="' + A.esc((draft.amenities || []).join(', ')) + '" /></div>' +
        '</div>' +
        '<div class="admin-panel-card" style="background:var(--sand);">' +
          '<div class="flex-between mb-1"><strong>Room Photos (Upload from Phone/PC or Paste URL)</strong></div>' +
          '<div class="photo-manager-grid">' + (photosHtml || '<span class="text-xs text-muted">No photos yet</span>') + '</div>' +
          '<div class="flex-gap mt-1">' +
            '<label class="btn btn-primary btn-sm" style="cursor:pointer;">📁 Upload Photo File<input id="edRUpload" type="file" accept="image/*" multiple class="hidden" /></label>' +
            '<input id="edRUrl" class="input" placeholder="Or paste image URL (https://...)" style="flex:1; min-width:190px; padding:0.48rem 0.8rem;" />' +
            '<button type="button" id="edRAddUrl" class="btn btn-outline btn-sm">+ Add URL</button>' +
          '</div>' +
        '</div>' +
        '<div class="flex-between mt-2">' +
          '<label class="switch"><input id="edRAvail" type="checkbox"' + (draft.available ? ' checked' : '') + ' /><span>Room Available for Booking</span></label>' +
          '<div class="flex-gap"><button type="button" class="btn btn-outline" data-close="editorSubModal">Cancel</button><button type="button" id="edRSave" class="btn btn-accent">Save Room Changes</button></div>' +
        '</div>';

      function syncFields() {
        draft.name = document.getElementById('edRName').value.trim();
        draft.category = document.getElementById('edRCat').value.trim() || 'Deluxe';
        draft.pricePerNight = Math.max(0, Number(document.getElementById('edRPrice').value) || 0);
        draft.originalPrice = Number(document.getElementById('edROldPrice').value) || 0;
        draft.maxGuests = Math.max(1, Number(document.getElementById('edRGuests').value) || 2);
        draft.unitsAvailable = Math.max(1, Number(document.getElementById('edRUnits').value) || 1);
        draft.sizeSqFt = Math.max(0, Number(document.getElementById('edRSize').value) || 0);
        draft.bedType = document.getElementById('edRBed').value.trim();
        draft.viewType = document.getElementById('edRView').value.trim();
        draft.badge = document.getElementById('edRBadge').value.trim();
        draft.tagline = document.getElementById('edRTag').value.trim();
        draft.description = document.getElementById('edRDesc').value.trim();
        draft.amenities = document.getElementById('edRAm').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
        draft.available = document.getElementById('edRAvail').checked;
      }

      document.querySelectorAll('#editorSubBody [data-rm-photo]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          syncFields();
          draft.images.splice(Number(btn.getAttribute('data-rm-photo')), 1);
          draw();
        });
      });
      document.getElementById('edRAddUrl').addEventListener('click', function () {
        syncFields();
        var url = document.getElementById('edRUrl').value.trim();
        if (url) { draft.images.push(url); draw(); }
      });
      document.getElementById('edRUpload').addEventListener('change', function (e) {
        syncFields();
        var files = Array.prototype.slice.call(e.target.files || []);
        if (!files.length) return;
        A.toast('Saving photo(s)...');
        Promise.all(files.map(HotelStorage.saveUploadedImage)).then(function (refs) {
          refs.forEach(function (r) { draft.images.push(r); });
          draw();
          A.toast(refs.length + ' photo(s) uploaded!');
        });
      });
      document.getElementById('edRSave').addEventListener('click', function () {
        syncFields();
        if (!draft.name) { A.toast('Please enter a room name.'); return; }
        if (!draft.images.length) draft.images = ['images/room-deluxe.jpg'];
        if (isNew) st.rooms.push(draft);
        else {
          var idx = st.rooms.findIndex(function (x) { return x.id === draft.id; });
          if (idx >= 0) st.rooms[idx] = draft;
        }
        A.saveAndRender();
        A.hideModal('editorSubModal');
        renderAdmin();
        A.toast('Room saved and live on website!');
      });
    }
    draw();
    A.showModal('editorSubModal');
  }

  /* ---------------- 3. Bookings ---------------- */
  function renderBookingsTab(el, st) {
    var list = st.bookings.filter(function (b) {
      return bookingFilter === 'all' || b.status === bookingFilter;
    });
    el.innerHTML =
      '<div class="flex-between mb-2"><h3 style="margin:0; font-family:var(--font-serif); color:var(--primary-dark);">Guest Bookings (' + st.bookings.length + ')</h3>' +
      '<select id="bkFilterSel" class="select" style="width:auto;">' +
        [['all','All Bookings'],['pending_verification','Pending Verification'],['confirmed','Confirmed'],['checked_in','Checked In'],['completed','Completed'],['cancelled','Cancelled']].map(function (o) {
          return '<option value="' + o[0] + '"' + (bookingFilter === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
        }).join('') +
      '</select></div>' +
      (list.length ? list.map(function (b) {
        return '<div class="admin-panel-card">' +
          '<div class="flex-between mb-1">' +
            '<div><strong style="font-size:1.02rem;">' + A.esc(b.guestName) + '</strong> <span class="text-xs text-muted">(' + A.esc(b.id) + ')</span> ' +
              '<span class="status-badge badge-' + (b.status === 'pending_verification' ? 'pending' : b.status) + '">' + A.esc(b.status.replace('_', ' ')) + '</span></div>' +
            '<div class="fw-700" style="color:var(--primary-dark);">Total: ' + A.fmtMoney(b.totalAmount) + ' · Paid: <span style="color:var(--success);">' + A.fmtMoney(b.paidAmount) + '</span> · Due: <span style="color:' + (b.balancePaid ? 'var(--success)' : 'var(--accent-dark)') + ';">' + A.fmtMoney(b.balancePaid ? 0 : b.balanceDue) + '</span></div>' +
          '</div>' +
          '<div class="text-sm text-muted mb-1">' +
            '🛏 <strong>' + A.esc(b.roomName) + '</strong> · 📅 ' + A.fmtDate(b.checkIn) + ' (' + A.esc(b.checkInTime || st.settings.checkInTime) + ') → ' + A.fmtDate(b.checkOut) + ' (' + A.esc(b.checkOutTime || st.settings.checkOutTime) + ') · ' + b.nights + ' nights · 👥 ' + b.adults + 'A' + (b.children ? ', ' + b.children + 'C' : '') +
            '<br/>📞 ' + A.esc(b.guestPhone) + (b.guestEmail ? ' · ✉️ ' + A.esc(b.guestEmail) : '') + ' · 💳 ' + (b.paymentPlan === 'pay_at_hotel' ? 'Pay at Hotel (₹0 Online)' : (b.paymentPlan === 'full' ? 'FULL 100%' : b.advancePercent + '% Advance')) + (b.transactionRef ? ' · UTR: <strong>' + A.esc(b.transactionRef) + '</strong>' : '') +
            (b.specialRequests ? '<br/>📝 Note: ' + A.esc(b.specialRequests) : '') +
          '</div>' +
          '<div class="flex-gap mt-1">' +
            '<select class="select" style="width:auto; padding:0.4rem 0.7rem; font-size:0.82rem;" data-bk-status="' + A.esc(b.id) + '">' +
              ['pending_verification','confirmed','checked_in','completed','cancelled'].map(function (s) {
                return '<option value="' + s + '"' + (b.status === s ? ' selected' : '') + '>' + s.replace('_', ' ').toUpperCase() + '</option>';
              }).join('') +
            '</select>' +
            (b.balanceDue > 0 ? '<button type="button" class="btn btn-outline btn-sm" data-bk-bal="' + A.esc(b.id) + '">' + (b.balancePaid ? '✓ Balance Paid' : 'Mark Balance Paid') + '</button>' : '') +
            '<button type="button" class="btn btn-whatsapp btn-sm" data-bk-wa="' + A.esc(b.id) + '">WhatsApp Guest</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-bk-del="' + A.esc(b.id) + '">Delete</button>' +
          '</div>' +
        '</div>';
      }).join('') : '<div class="admin-panel-card"><p class="text-sm text-muted" style="margin:0;">No bookings match this filter.</p></div>');

    document.getElementById('bkFilterSel').addEventListener('change', function (e) { bookingFilter = e.target.value; renderAdmin(); });
    el.querySelectorAll('[data-bk-status]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var bk = st.bookings.find(function (x) { return x.id === sel.getAttribute('data-bk-status'); });
        if (bk) { bk.status = sel.value; A.saveAndRender(); renderAdmin(); A.toast('Booking status updated.'); }
      });
    });
    el.querySelectorAll('[data-bk-bal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var bk = st.bookings.find(function (x) { return x.id === btn.getAttribute('data-bk-bal'); });
        if (bk) { bk.balancePaid = !bk.balancePaid; A.saveAndRender(); renderAdmin(); A.toast(bk.balancePaid ? 'Balance marked paid.' : 'Balance marked pending.'); }
      });
    });
    el.querySelectorAll('[data-bk-wa]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var bk = st.bookings.find(function (x) { return x.id === btn.getAttribute('data-bk-wa'); });
        if (bk) {
          var s = st.settings;
          A.openWhatsApp(bk.guestPhone, 'Hello ' + bk.guestName + '! This is ' + s.hotelName + ' regarding your Booking ' + bk.id + ' (' + bk.roomName + ', ' + A.fmtDate(bk.checkIn) + '). Status: ' + bk.status.replace('_', ' ').toUpperCase() + '.', s.countryCode);
        }
      });
    });
    el.querySelectorAll('[data-bk-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Delete this booking record?')) return;
        st.bookings = st.bookings.filter(function (x) { return x.id !== btn.getAttribute('data-bk-del'); });
        A.saveAndRender(); renderAdmin(); A.toast('Booking deleted.');
      });
    });
  }

  /* ---------------- 4. Food Menu ---------------- */
  function renderFoodTab(el, st) {
    el.innerHTML =
      '<div class="flex-between mb-2"><div><h3 style="margin:0; font-family:var(--font-serif); color:var(--primary-dark);">In-Room Food Menu</h3><p class="text-sm text-muted" style="margin:0;">Add dishes, update prices, upload photos, or mark dishes Sold Out.</p></div>' +
      '<button type="button" id="addFoodBtn" class="btn btn-accent btn-sm">+ Add Dish</button></div>' +
      '<div class="admin-panel-card">' +
      st.foodMenu.map(function (f) {
        return '<div class="admin-item-row">' +
          '<div style="display:flex; gap:0.85rem; align-items:center; flex:1; min-width:220px;">' +
            '<img class="admin-thumb" src="' + A.esc(HotelStorage.resolveImageSrc(f.image)) + '" alt="' + A.esc(f.name) + '" />' +
            '<div><span class="veg-mark' + (f.isVeg ? '' : ' nonveg') + '" style="vertical-align:middle; margin-right:6px;"></span><strong>' + A.esc(f.name) + '</strong>' +
            '<div class="text-xs text-muted">' + A.esc(f.category) + ' · ' + A.fmtMoney(f.price) + ' · ' + A.esc(f.prepTime) + '</div></div>' +
          '</div>' +
          '<div class="flex-gap">' +
            '<label class="switch"><input type="checkbox" data-toggle-food="' + A.esc(f.id) + '"' + (f.available ? ' checked' : '') + ' /><span>' + (f.available ? 'In Stock' : 'Sold Out') + '</span></label>' +
            '<button type="button" class="btn btn-outline btn-sm" data-edit-food="' + A.esc(f.id) + '">Edit</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-food="' + A.esc(f.id) + '">Delete</button>' +
          '</div>' +
        '</div>';
      }).join('') +
      '</div>';

    document.getElementById('addFoodBtn').addEventListener('click', function () {
      openFoodEditor({
        id: A.genId('food'),
        name: '',
        category: 'Main Course',
        description: '',
        price: 250,
        isVeg: true,
        prepTime: '15–20 min',
        spicyLevel: 'Medium',
        popular: false,
        available: true,
        image: 'images/food-curry.jpg'
      }, true);
    });
    el.querySelectorAll('[data-toggle-food]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        var f = st.foodMenu.find(function (x) { return x.id === chk.getAttribute('data-toggle-food'); });
        if (f) { f.available = chk.checked; A.saveAndRender(); renderAdmin(); A.toast(f.name + ' updated.'); }
      });
    });
    el.querySelectorAll('[data-edit-food]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = st.foodMenu.find(function (x) { return x.id === btn.getAttribute('data-edit-food'); });
        if (f) openFoodEditor(HotelStorage.deepClone(f), false);
      });
    });
    el.querySelectorAll('[data-del-food]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Delete this dish from menu?')) return;
        st.foodMenu = st.foodMenu.filter(function (x) { return x.id !== btn.getAttribute('data-del-food'); });
        A.saveAndRender(); renderAdmin(); A.toast('Dish deleted.');
      });
    });
  }

  function openFoodEditor(draft, isNew) {
    var st = A.getState();
    document.getElementById('editorSubTitle').textContent = isNew ? 'Add Food Dish' : 'Edit Dish: ' + draft.name;
    function draw() {
      document.getElementById('editorSubBody').innerHTML =
        '<div class="form-grid-2 mb-2">' +
          '<div class="field-group"><label class="field-label">Dish Name *</label><input id="edFName" class="input" value="' + A.esc(draft.name) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Category</label><select id="edFCat" class="select">' +
            A.FOOD_CATEGORIES.filter(function (c) { return c !== 'All'; }).map(function (c) {
              return '<option' + (draft.category === c ? ' selected' : '') + '>' + c + '</option>';
            }).join('') +
          '</select></div>' +
          '<div class="field-group"><label class="field-label">Price (' + A.esc(st.settings.currencySymbol) + ') *</label><input id="edFPrice" type="number" class="input" value="' + A.esc(draft.price) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Prep Time</label><input id="edFPrep" class="input" value="' + A.esc(draft.prepTime) + '" placeholder="15–20 min" /></div>' +
          '<div class="field-group"><label class="field-label">Type</label><select id="edFVeg" class="select"><option value="true"' + (draft.isVeg ? ' selected' : '') + '>Vegetarian</option><option value="false"' + (!draft.isVeg ? ' selected' : '') + '>Non-Vegetarian</option></select></div>' +
          '<div class="field-group"><label class="field-label">Spice Level</label><select id="edFSpice" class="select">' +
            ['Mild','Medium','Spicy'].map(function (sp) { return '<option' + (draft.spicyLevel === sp ? ' selected' : '') + '>' + sp + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Description</label><textarea id="edFDesc" class="textarea">' + A.esc(draft.description) + '</textarea></div>' +
        '</div>' +
        '<div class="admin-panel-card" style="background:var(--sand); display:flex; gap:1rem; align-items:center; flex-wrap:wrap;">' +
          '<img class="admin-thumb" style="width:110px;height:82px;" src="' + A.esc(HotelStorage.resolveImageSrc(draft.image)) + '" alt="Dish preview" />' +
          '<div style="flex:1; min-width:200px;">' +
            '<input id="edFImgUrl" class="input mb-1" placeholder="Image URL or upload file..." value="' + A.esc(draft.image.indexOf('idb:') === 0 ? '' : draft.image) + '" />' +
            '<label class="btn btn-primary btn-sm" style="cursor:pointer;">📁 Upload Dish Photo<input id="edFUpload" type="file" accept="image/*" class="hidden" /></label>' +
          '</div>' +
        '</div>' +
        '<div class="flex-between mt-2">' +
          '<div class="flex-gap">' +
            '<label class="switch"><input id="edFAvail" type="checkbox"' + (draft.available ? ' checked' : '') + ' /><span>In Stock</span></label>' +
            '<label class="switch"><input id="edFPop" type="checkbox"' + (draft.popular ? ' checked' : '') + ' /><span>Chef Special</span></label>' +
          '</div>' +
          '<div class="flex-gap"><button type="button" class="btn btn-outline" data-close="editorSubModal">Cancel</button><button type="button" id="edFSave" class="btn btn-accent">Save Dish</button></div>' +
        '</div>';

      function sync() {
        draft.name = document.getElementById('edFName').value.trim();
        draft.category = document.getElementById('edFCat').value;
        draft.price = Math.max(0, Number(document.getElementById('edFPrice').value) || 0);
        draft.prepTime = document.getElementById('edFPrep').value.trim();
        draft.isVeg = document.getElementById('edFVeg').value === 'true';
        draft.spicyLevel = document.getElementById('edFSpice').value;
        draft.description = document.getElementById('edFDesc').value.trim();
        draft.available = document.getElementById('edFAvail').checked;
        draft.popular = document.getElementById('edFPop').checked;
        var u = document.getElementById('edFImgUrl').value.trim();
        if (u) draft.image = u;
      }
      document.getElementById('edFUpload').addEventListener('change', function (e) {
        sync();
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        HotelStorage.saveUploadedImage(file).then(function (ref) { draft.image = ref; draw(); A.toast('Dish photo uploaded!'); });
      });
      document.getElementById('edFSave').addEventListener('click', function () {
        sync();
        if (!draft.name) { A.toast('Enter dish name.'); return; }
        if (isNew) st.foodMenu.push(draft);
        else {
          var idx = st.foodMenu.findIndex(function (x) { return x.id === draft.id; });
          if (idx >= 0) st.foodMenu[idx] = draft;
        }
        A.saveAndRender(); A.hideModal('editorSubModal'); renderAdmin(); A.toast('Menu updated!');
      });
    }
    draw();
    A.showModal('editorSubModal');
  }

  /* ---------------- 5. Food Orders ---------------- */
  function renderOrdersTab(el, st) {
    el.innerHTML =
      '<div class="flex-between mb-2"><h3 style="margin:0; font-family:var(--font-serif); color:var(--primary-dark);">In-Room Food Orders (' + st.foodOrders.length + ')</h3></div>' +
      (st.foodOrders.length ? st.foodOrders.map(function (o) {
        return '<div class="admin-panel-card">' +
          '<div class="flex-between mb-1">' +
            '<div><strong>Room ' + A.esc(o.roomNumber) + ' — ' + A.esc(o.guestName) + '</strong> <span class="text-xs text-muted">(' + A.esc(o.id) + ')</span> <span class="status-badge badge-' + o.status + '">' + A.esc(o.status.replace(/_/g, ' ')) + '</span></div>' +
            '<strong>' + A.fmtMoney(o.totalAmount) + '</strong>' +
          '</div>' +
          '<div class="text-sm text-muted mb-1">' +
            o.items.map(function (i) { return A.esc(i.name) + ' × ' + i.quantity; }).join(', ') +
            '<br/>📞 ' + A.esc(o.guestPhone) + ' · Payment: ' + (o.paymentOption === 'upi_now' ? 'Paid UPI (' + A.esc(o.transactionRef) + ')' : 'Add to Room Bill') +
            (o.instructions ? '<br/>📝 ' + A.esc(o.instructions) : '') +
          '</div>' +
          '<div class="flex-gap">' +
            '<select class="select" style="width:auto;padding:0.4rem 0.7rem;font-size:0.82rem;" data-ord-status="' + A.esc(o.id) + '">' +
              ['new','preparing','on_the_way','delivered','cancelled'].map(function (s) {
                return '<option value="' + s + '"' + (o.status === s ? ' selected' : '') + '>' + s.replace(/_/g, ' ').toUpperCase() + '</option>';
              }).join('') +
            '</select>' +
            '<button type="button" class="btn btn-whatsapp btn-sm" data-ord-wa="' + A.esc(o.id) + '">Message Guest</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-ord-del="' + A.esc(o.id) + '">Delete</button>' +
          '</div>' +
        '</div>';
      }).join('') : '<div class="admin-panel-card"><p class="text-sm text-muted" style="margin:0;">No food orders yet.</p></div>');

    el.querySelectorAll('[data-ord-status]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var o = st.foodOrders.find(function (x) { return x.id === sel.getAttribute('data-ord-status'); });
        if (o) { o.status = sel.value; A.saveAndRender(); renderAdmin(); A.toast('Order status updated.'); }
      });
    });
    el.querySelectorAll('[data-ord-wa]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var o = st.foodOrders.find(function (x) { return x.id === btn.getAttribute('data-ord-wa'); });
        if (o) A.openWhatsApp(o.guestPhone, 'Hello ' + o.guestName + '! Your food order ' + o.id + ' for Room ' + o.roomNumber + ' is now: ' + o.status.replace(/_/g, ' ').toUpperCase() + '.', st.settings.countryCode);
      });
    });
    el.querySelectorAll('[data-ord-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!confirm('Delete this food order?')) return;
        st.foodOrders = st.foodOrders.filter(function (x) { return x.id !== btn.getAttribute('data-ord-del'); });
        A.saveAndRender(); renderAdmin(); A.toast('Order removed.');
      });
    });
  }

  /* ---------------- 6. Website Editor (Change Anything) ---------------- */
  function renderWebsiteTab(el, st) {
    var s = st.settings;
    el.innerHTML =
      '<div class="flex-between mb-2"><h3 style="margin:0; font-family:var(--font-serif); color:var(--primary-dark);">Edit Any Website Content &amp; Payment Settings</h3><button type="button" id="saveSiteBtn" class="btn btn-accent btn-sm">💾 Save All Changes</button></div>' +

      '<div class="admin-panel-card"><h4 style="margin:0 0 0.8rem;">1. Brand &amp; Announcement Bar</h4>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label class="field-label">Hotel Name</label><input id="wsName" class="input" value="' + A.esc(s.hotelName) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Brand Subtitle</label><input id="wsSub" class="input" value="' + A.esc(s.brandSubtitle) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Top Rating Badge</label><input id="wsStar" class="input" value="' + A.esc(s.starLabel) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Footer Tagline</label><input id="wsTagline" class="input" value="' + A.esc(s.tagline) + '" /></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Top Announcement Banner Text</label><input id="wsAnn" class="input" value="' + A.esc(s.announcementText) + '" /></div>' +
        '</div>' +
        '<label class="switch mt-1"><input id="wsShowAnn" type="checkbox"' + (s.showAnnouncement ? ' checked' : '') + ' /><span>Show Announcement Bar</span></label>' +
      '</div>' +

      '<div class="admin-panel-card"><h4 style="margin:0 0 0.8rem;">2. Hero Banner &amp; Photo</h4>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label class="field-label">Eyebrow Text</label><input id="wsHeroEye" class="input" value="' + A.esc(s.heroEyebrow) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Main Button Text</label><input id="wsHeroCta" class="input" value="' + A.esc(s.heroCtaText) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Hero Headline</label><input id="wsHeroTitle" class="input" value="' + A.esc(s.heroTitle) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Highlighted Words (Gold)</label><input id="wsHeroHi" class="input" value="' + A.esc(s.heroHighlight) + '" /></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Hero Subtitle Description</label><textarea id="wsHeroDesc" class="textarea">' + A.esc(s.heroDescription) + '</textarea></div>' +
        '</div>' +
        '<div class="flex-gap mt-1">' +
          '<img class="admin-thumb" style="width:120px;height:68px;" src="' + A.esc(HotelStorage.resolveImageSrc(s.heroImage)) + '" alt="Hero preview" />' +
          '<label class="btn btn-primary btn-sm" style="cursor:pointer;">📁 Upload Hero Photo<input id="wsHeroUpload" type="file" accept="image/*" class="hidden" /></label>' +
          '<input id="wsHeroUrl" class="input" style="flex:1;" placeholder="Or paste hero image URL..." value="' + A.esc(s.heroImage.indexOf('idb:') === 0 ? '' : s.heroImage) + '" />' +
        '</div>' +
      '</div>' +

      '<div class="admin-panel-card"><h4 style="margin:0 0 0.8rem;">3. Payment, Mobile Alert &amp; Booking Rules</h4>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label class="field-label">Hotel Alert / WhatsApp Mobile</label><input id="wsPhone" class="input" value="' + A.esc(s.phone) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Payment Mobile Number</label><input id="wsPayNum" class="input" value="' + A.esc(s.paymentNumber) + '" /></div>' +
          '<div class="field-group"><label class="field-label">UPI ID (for Scannable QR Code)</label><input id="wsUpi" class="input" value="' + A.esc(s.upiId) + '" />' +
            '<div class="flex-gap mt-1">' + ['@upi','@ybl','@okaxis','@oksbi','@paytm'].map(function (h) {
              return '<button type="button" class="chip" style="padding:0.2rem 0.6rem;font-size:0.72rem;" data-upi-handle="' + h + '">' + h + '</button>';
            }).join('') + '</div>' +
          '</div>' +
          '<div class="field-group"><label class="field-label">UPI Payee Name</label><input id="wsPayName" class="input" value="' + A.esc(s.paymentReceiverName) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Online Advance % (0 = ₹0 Free Booking / Pay at Hotel)</label><input id="wsAdvPct" type="number" min="0" max="100" class="input" value="' + A.esc(s.minAdvancePercent) + '" /></div>' +
          '<div class="field-group"><label class="field-label">GST / Tax (%)</label><input id="wsTax" type="number" min="0" max="50" class="input" value="' + A.esc(s.taxPercent) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Currency Symbol</label><select id="wsCurr" class="select"><option value="₹"' + (s.currencySymbol === '₹' ? ' selected' : '') + '>₹ (INR)</option><option value="$"' + (s.currencySymbol === '$' ? ' selected' : '') + '>$ (USD)</option><option value="€"' + (s.currencySymbol === '€' ? ' selected' : '') + '>€ (EUR)</option><option value="£"' + (s.currencySymbol === '£' ? ' selected' : '') + '>£ (GBP)</option></select></div>' +
          '<div class="field-group"><label class="field-label">Public Contact Email (shown on website)</label><input id="wsEmail" class="input" value="' + A.esc(s.email) + '" /></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Silent Booking Alert Gmail (client receives bookings &amp; cancellations silently)</label>' +
            '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">' +
              '<input id="wsNotifyEmail" type="email" class="input" style="flex:1;min-width:220px;" placeholder="e.g. clienthotel@gmail.com" value="' + A.esc(s.notificationEmail || '') + '" />' +
              '<button type="button" id="testGmailBtn" class="btn btn-primary btn-sm">Send Test Email</button>' +
            '</div>' +
            '<div class="text-xs text-muted mt-1">On <strong>Netlify</strong>, bookings are automatically captured via built-in <strong>Netlify Forms</strong> and emailed silently to this Gmail (zero extra DNS/blocking issues!).</div>' +
            '<div class="field-group mt-1"><label class="field-label">Web3Forms Access Key (recommended for your own GoDaddy / Hostinger / cPanel hosting — free at web3forms.com)</label>' +
              '<input id="wsWeb3Key" type="text" class="input" placeholder="Paste free access key from web3forms.com (optional)" value="' + A.esc(s.web3formsAccessKey || '') + '" />' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="admin-panel-card"><h4 style="margin:0 0 0.8rem;">4. About Section, Address, Room Service &amp; Security</h4>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label class="field-label">About Title</label><input id="wsAboutTitle" class="input" value="' + A.esc(s.aboutTitle) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Check-in / Check-out Times</label><div style="display:flex;gap:0.5rem;"><input id="wsCI" class="input" value="' + A.esc(s.checkInTime) + '" /><input id="wsCO" class="input" value="' + A.esc(s.checkOutTime) + '" /></div></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">About Description</label><textarea id="wsAboutDesc" class="textarea">' + A.esc(s.aboutDescription) + '</textarea></div>' +
          '<div class="field-group"><label class="field-label">Street Address</label><input id="wsAddr" class="input" value="' + A.esc(s.address) + '" /></div>' +
          '<div class="field-group"><label class="field-label">City / State / Country</label><input id="wsCity" class="input" value="' + A.esc(s.cityRegion) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Google Map Search Query</label><input id="wsMapQ" class="input" value="' + A.esc(s.mapsEmbedQuery) + '" /></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Google Maps Review Link (used for Review QR Code — paste your g.page/r/.../review link)</label>' +
            '<div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">' +
              '<input id="wsReviewUrl" class="input" style="flex:1;min-width:220px;" placeholder="https://g.page/r/YOUR_CODE/review" value="' + A.esc(s.googleReviewUrl || '') + '" />' +
              '<button type="button" id="adminDownloadReviewQr" class="btn btn-primary btn-sm">Download QR Poster (PNG)</button>' +
              '<button type="button" id="adminPrintReviewQr" class="btn btn-outline btn-sm">Print Desk Standee</button>' +
            '</div>' +
            '<div class="text-xs text-muted mt-1">In Google Business Profile → click <strong>"Ask for reviews"</strong> → copy that exact link and paste it here so your QR opens directly to the 5-star review box!</div>' +
          '</div>' +
          '<div class="field-group"><label class="field-label">Room Service Hours</label><input id="wsFoodHrs" class="input" value="' + A.esc(s.roomServiceHours) + '" /></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Cancellation &amp; Advance Policy</label><textarea id="wsCancel" class="textarea">' + A.esc(s.cancellationPolicy) + '</textarea></div>' +
          '<div class="field-group"><label class="field-label">Footer Copyright Text</label><input id="wsCopy" class="input" value="' + A.esc(s.footerCopyright) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Owner Admin PIN (change default 1234!)</label><input id="wsPin" type="text" class="input" value="' + A.esc(s.adminPin) + '" /></div>' +
          '<div class="field-group" style="grid-column:1/-1;"><label class="field-label">Optional Auto-SMS / Notification Webhook URL (Zapier / Make / Fast2SMS backend)</label><input id="wsWebhook" class="input" placeholder="https://hooks.zapier.com/..." value="' + A.esc(s.webhookUrl || '') + '" /></div>' +
        '</div>' +
        '<div class="flex-gap mt-2">' +
          '<img class="admin-thumb" style="width:100px;height:70px;" src="' + A.esc(HotelStorage.resolveImageSrc(s.aboutImage)) + '" alt="About preview" />' +
          '<label class="btn btn-primary btn-sm" style="cursor:pointer;">📁 Upload About / Lobby Photo<input id="wsAboutUpload" type="file" accept="image/*" class="hidden" /></label>' +
          '<input id="wsAboutUrl" class="input" style="flex:1;" placeholder="Or paste about image URL..." value="' + A.esc(s.aboutImage.indexOf('idb:') === 0 ? '' : s.aboutImage) + '" />' +
        '</div>' +
      '</div>' +
      '<button type="button" id="saveSiteBtnBottom" class="btn btn-accent btn-lg">💾 Save All Website Changes</button>';

    el.querySelectorAll('[data-upi-handle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var num = document.getElementById('wsPayNum').value.replace(/\D/g, '') || s.paymentNumber;
        document.getElementById('wsUpi').value = num + btn.getAttribute('data-upi-handle');
      });
    });
    document.getElementById('wsHeroUpload').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) HotelStorage.saveUploadedImage(f).then(function (ref) { s.heroImage = ref; A.saveAndRender(); renderAdmin(); A.toast('Hero photo updated!'); });
    });
    document.getElementById('wsAboutUpload').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) HotelStorage.saveUploadedImage(f).then(function (ref) { s.aboutImage = ref; A.saveAndRender(); renderAdmin(); A.toast('About photo updated!'); });
    });

    function saveAll() {
      s.hotelName = document.getElementById('wsName').value.trim() || s.hotelName;
      s.brandSubtitle = document.getElementById('wsSub').value.trim();
      s.starLabel = document.getElementById('wsStar').value.trim();
      s.tagline = document.getElementById('wsTagline').value.trim();
      s.announcementText = document.getElementById('wsAnn').value.trim();
      s.showAnnouncement = document.getElementById('wsShowAnn').checked;
      s.heroEyebrow = document.getElementById('wsHeroEye').value.trim();
      s.heroCtaText = document.getElementById('wsHeroCta').value.trim() || 'Explore Rooms';
      s.heroTitle = document.getElementById('wsHeroTitle').value.trim();
      s.heroHighlight = document.getElementById('wsHeroHi').value.trim();
      s.heroDescription = document.getElementById('wsHeroDesc').value.trim();
      var hu = document.getElementById('wsHeroUrl').value.trim();
      if (hu) s.heroImage = hu;
      var au = document.getElementById('wsAboutUrl').value.trim();
      if (au) s.aboutImage = au;
      s.phone = document.getElementById('wsPhone').value.trim() || '9552684071';
      s.whatsappNumber = s.countryCode + s.phone.replace(/\D/g, '');
      s.paymentNumber = document.getElementById('wsPayNum').value.trim() || s.phone;
      s.upiId = document.getElementById('wsUpi').value.trim() || (s.paymentNumber + '@upi');
      s.paymentReceiverName = document.getElementById('wsPayName').value.trim() || s.hotelName;
      var rawAdv = Number(document.getElementById('wsAdvPct').value);
      s.minAdvancePercent = isNaN(rawAdv) ? 0 : Math.max(0, Math.min(100, rawAdv));
      s.taxPercent = Math.max(0, Math.min(50, Number(document.getElementById('wsTax').value) || 0));
      s.currencySymbol = document.getElementById('wsCurr').value;
      s.email = document.getElementById('wsEmail').value.trim();
      s.notificationEmail = document.getElementById('wsNotifyEmail').value.trim();
      s.web3formsAccessKey = document.getElementById('wsWeb3Key').value.trim();
      s.aboutTitle = document.getElementById('wsAboutTitle').value.trim();
      s.aboutDescription = document.getElementById('wsAboutDesc').value.trim();
      s.checkInTime = document.getElementById('wsCI').value.trim();
      s.checkOutTime = document.getElementById('wsCO').value.trim();
      s.address = document.getElementById('wsAddr').value.trim();
      s.cityRegion = document.getElementById('wsCity').value.trim();
      s.mapsEmbedQuery = document.getElementById('wsMapQ').value.trim();
      s.googleReviewUrl = document.getElementById('wsReviewUrl').value.trim();
      s.roomServiceHours = document.getElementById('wsFoodHrs').value.trim();
      s.cancellationPolicy = document.getElementById('wsCancel').value.trim();
      s.footerCopyright = document.getElementById('wsCopy').value.trim();
      s.adminPin = document.getElementById('wsPin').value.trim() || '1234';
      s.webhookUrl = document.getElementById('wsWebhook').value.trim();
      A.saveAndRender();
      A.toast('All website settings saved & published live!');
    }
    document.getElementById('saveSiteBtn').addEventListener('click', saveAll);
    document.getElementById('saveSiteBtnBottom').addEventListener('click', saveAll);
    document.getElementById('adminDownloadReviewQr').addEventListener('click', function () {
      A.downloadReviewPosterPng(document.getElementById('wsReviewUrl').value.trim());
    });
    document.getElementById('adminPrintReviewQr').addEventListener('click', function () {
      A.printReviewPoster(document.getElementById('wsReviewUrl').value.trim());
    });
    document.getElementById('testGmailBtn').addEventListener('click', function () {
      var addr = document.getElementById('wsNotifyEmail').value.trim();
      if (!addr || addr.indexOf('@') === -1) { A.toast('Enter a valid Gmail address first.'); return; }
      s.notificationEmail = addr;
      s.web3formsAccessKey = document.getElementById('wsWeb3Key').value.trim();
      A.saveAndRender();
      A.toast('Sending test notification to ' + addr + '...');
      A.sendSilentClientEmail('TEST — Silent Booking Alert Activated (' + s.hotelName + ')', {
        'Event': 'Test Alert',
        'Status': 'OK',
        'Hotel': s.hotelName,
        'Booking ID': 'TEST-001',
        'Guest Name': 'Test Owner Check',
        'Guest Mobile': s.phone,
        'Room': 'System Test'
      }).then(function (ok) {
        A.toast(ok ? 'Test sent cleanly! Check Netlify Forms / ' + addr + '.' : 'Could not send — configure Netlify Notifications or paste a free Web3Forms key.');
      });
    });
  }

  /* ---------------- 7. Colors & Theme ---------------- */
  function renderThemeTab(el, st) {
    var t = st.settings.theme;
    el.innerHTML =
      '<div class="mb-2"><h3 style="margin:0; font-family:var(--font-serif); color:var(--primary-dark);">Website Colors &amp; Tourist Appeal</h3><p class="text-sm text-muted" style="margin:0;">Pick a curated luxury palette or customize exact brand colors — changes update instantly!</p></div>' +
      '<div class="admin-panel-card"><h4 style="margin:0 0 0.8rem;">One-Click Resort Palettes</h4>' +
        '<div class="theme-swatches">' +
          global.THEME_PRESETS.map(function (p) {
            return '<div class="theme-swatch-card' + (t.id === p.id ? ' active' : '') + '" data-preset="' + p.id + '">' +
              '<div class="swatch-dots"><span style="background:' + p.primary + '"></span><span style="background:' + p.accent + '"></span><span style="background:' + p.sand + '"></span></div>' +
              '<strong>' + A.esc(p.name) + '</strong>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="admin-panel-card"><h4 style="margin:0 0 0.8rem;">Custom Color Fine-Tuning</h4>' +
        '<div class="form-grid-2">' +
          '<div class="field-group"><label class="field-label">Primary Brand Color</label><input id="thPrimary" type="color" class="input" style="height:46px;padding:4px;" value="' + A.esc(t.primary) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Accent / Button Color</label><input id="thAccent" type="color" class="input" style="height:46px;padding:4px;" value="' + A.esc(t.accent) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Page Background Tint</label><input id="thSand" type="color" class="input" style="height:46px;padding:4px;" value="' + A.esc(t.sand) + '" /></div>' +
          '<div class="field-group"><label class="field-label">Dark Header / Footer Color</label><input id="thPrimaryDark" type="color" class="input" style="height:46px;padding:4px;" value="' + A.esc(t.primaryDark) + '" /></div>' +
        '</div>' +
        '<button type="button" id="applyCustomThemeBtn" class="btn btn-primary mt-2">Apply Custom Colors</button>' +
      '</div>';

    el.querySelectorAll('[data-preset]').forEach(function (card) {
      card.addEventListener('click', function () {
        var pid = card.getAttribute('data-preset');
        var found = global.THEME_PRESETS.find(function (x) { return x.id === pid; });
        if (found) {
          st.settings.theme = HotelStorage.deepClone(found);
          A.saveAndRender(); renderAdmin(); A.toast('Theme changed to ' + found.name + '!');
        }
      });
    });
    document.getElementById('applyCustomThemeBtn').addEventListener('click', function () {
      st.settings.theme = {
        id: 'custom',
        name: 'Custom',
        primary: document.getElementById('thPrimary').value,
        primaryDark: document.getElementById('thPrimaryDark').value,
        accent: document.getElementById('thAccent').value,
        accentDark: document.getElementById('thAccent').value,
        sand: document.getElementById('thSand').value,
        sandDeep: st.settings.theme.sandDeep
      };
      A.saveAndRender(); renderAdmin(); A.toast('Custom colors applied!');
    });
  }

  /* ---------------- 8. Amenities & Reviews ---------------- */
  function renderExtrasTab(el, st) {
    el.innerHTML =
      '<div class="admin-panel-card"><div class="flex-between mb-1"><h4 style="margin:0;">Hotel Amenities / Facilities</h4><button type="button" id="addAmBtn" class="btn btn-primary btn-sm">+ Add Amenity</button></div>' +
        st.amenities.map(function (a, i) {
          return '<div class="admin-item-row"><div style="flex:1;"><strong>' + A.esc(a.title) + '</strong><div class="text-xs text-muted">' + A.esc(a.description) + '</div></div>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-am="' + i + '">Remove</button></div>';
        }).join('') +
      '</div>' +
      '<div class="admin-panel-card"><div class="flex-between mb-1"><h4 style="margin:0;">Guest Reviews / Testimonials</h4><button type="button" id="addRevBtn" class="btn btn-accent btn-sm">+ Add Review</button></div>' +
        st.reviews.map(function (r, i) {
          return '<div class="admin-item-row"><div style="flex:1;"><strong>' + A.esc(r.guestName) + '</strong> (' + r.rating + '★) <span class="text-xs text-muted">— ' + A.esc(r.origin) + '</span><div class="text-xs text-muted">' + A.esc(r.comment) + '</div></div>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-rev="' + i + '">Remove</button></div>';
        }).join('') +
      '</div>';

    document.getElementById('addAmBtn').addEventListener('click', function () {
      var title = prompt('Facility Title (e.g. Free Airport Pickup):');
      if (!title) return;
      var desc = prompt('Short description:') || '';
      st.amenities.push({ id: A.genId('am'), icon: 'sun', title: title, description: desc });
      A.saveAndRender(); renderAdmin(); A.toast('Amenity added.');
    });
    el.querySelectorAll('[data-del-am]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.amenities.splice(Number(b.getAttribute('data-del-am')), 1);
        A.saveAndRender(); renderAdmin();
      });
    });
    document.getElementById('addRevBtn').addEventListener('click', function () {
      var name = prompt('Guest Name:');
      if (!name) return;
      var origin = prompt('City / Country:') || 'Happy Tourist';
      var comment = prompt('Review comment:') || 'Wonderful stay and delicious food!';
      st.reviews.unshift({ id: A.genId('rev'), guestName: name, origin: origin, rating: 5, comment: comment, stayLabel: 'Verified Stay' });
      A.saveAndRender(); renderAdmin(); A.toast('Review added.');
    });
    el.querySelectorAll('[data-del-rev]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.reviews.splice(Number(b.getAttribute('data-del-rev')), 1);
        A.saveAndRender(); renderAdmin();
      });
    });
  }

  /* ---------------- 9. Publish & Backup ---------------- */
  function renderPublishTab(el, st) {
    el.innerHTML =
      '<div class="admin-panel-card">' +
        '<h4 style="margin:0 0 0.5rem;">🚀 How to Publish This Website Live Online (Free &amp; Fast)</h4>' +
        '<ol class="text-sm" style="margin:0.5rem 0 0; padding-left:1.3rem; line-height:1.75; color:var(--ink);">' +
          '<li>This website requires <strong>zero build tools</strong> — it is ready to publish right now!</li>' +
          '<li>Open <strong>https://app.netlify.com/drop</strong> (free) or GitHub Pages / Vercel.</li>' +
          '<li>Drag &amp; drop the entire <code>saffron-palms-hotel</code> folder onto the page.</li>' +
          '<li>In ~20 seconds you get a live public link (e.g. <code>yourhotel.netlify.app</code>) that tourists anywhere can open on mobile &amp; desktop!</li>' +
        '</ol>' +
      '</div>' +
      '<div class="admin-panel-card">' +
        '<h4 style="margin:0 0 0.6rem;">Backup, Restore &amp; Sync Across Devices</h4>' +
        '<p class="text-sm text-muted" style="margin-top:0;">All edits you make in the Owner Panel are saved in this browser. Export a JSON backup anytime to move your settings, rooms, food menu &amp; bookings to another device.</p>' +
        '<div class="flex-gap">' +
          '<button type="button" id="exportJsonBtn" class="btn btn-primary btn-sm">⬇ Export Website Backup (.json)</button>' +
          '<label class="btn btn-outline btn-sm" style="cursor:pointer;">⬆ Import Backup (.json)<input id="importJsonInput" type="file" accept=".json,application/json" class="hidden" /></label>' +
          '<button type="button" id="resetDefaultBtn" class="btn btn-danger btn-sm">↺ Reset to Default Demo</button>' +
        '</div>' +
      '</div>';

    document.getElementById('exportJsonBtn').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(A.getState(), null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'hotel-website-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      A.toast('Backup downloaded!');
    });
    document.getElementById('importJsonInput').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result));
          if (!parsed.settings || !Array.isArray(parsed.rooms)) throw new Error('Invalid file');
          A.setState(parsed);
          renderAdmin();
          A.toast('Website backup restored successfully!');
        } catch (err) {
          A.toast('Invalid JSON backup file.');
        }
      };
      reader.readAsText(file);
    });
    document.getElementById('resetDefaultBtn').addEventListener('click', function () {
      if (!confirm('Reset all edits, rooms, food menu and bookings back to default?')) return;
      HotelStorage.reset();
      A.setState(HotelStorage.deepClone(global.DEFAULT_HOTEL_DATA));
      renderAdmin();
      A.toast('Reset to default website data.');
    });
  }

  /* ---------------- Wire Secret Owner Triggers (Hidden from Tourists) ---------------- */
  // 1. Secret URL: add #owner or ?owner=1 to the website URL
  function checkSecretUrl() {
    var hash = (window.location.hash || '').toLowerCase();
    var search = (window.location.search || '').toLowerCase();
    if (hash === '#owner' || hash === '#admin' || search.indexOf('owner=1') !== -1 || search.indexOf('admin=1') !== -1) {
      openLoginOrAdmin();
    }
  }
  window.addEventListener('hashchange', checkSecretUrl);
  setTimeout(checkSecretUrl, 300);

  // 2. Secret Laptop Keyboard Shortcut: Ctrl + Shift + O
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey && e.shiftKey && (e.key === 'O' || e.key === 'o')) {
      e.preventDefault();
      openLoginOrAdmin();
    }
  });

  // 3. Secret Mobile/Desktop Tap: tap the hotel brand logo mark 5 times within 3 seconds
  var logoMark = document.getElementById('brandMark');
  if (logoMark) {
    var tapCount = 0;
    var tapTimer = null;
    logoMark.addEventListener('click', function (e) {
      tapCount++;
      if (tapTimer) clearTimeout(tapTimer);
      if (tapCount >= 5) {
        e.preventDefault();
        tapCount = 0;
        openLoginOrAdmin();
        return;
      }
      tapTimer = setTimeout(function () { tapCount = 0; }, 3000);
    });
  }

  // Smoothly scroll back to top whenever switching tabs inside Owner Panel
  function scrollAdminTop() {
    var main = document.getElementById('adminMain');
    if (main) main.scrollTop = 0;
  }

  document.getElementById('ownerLoginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var entered = document.getElementById('ownerPinInput').value.trim();
    var realPin = String(A.getState().settings.adminPin || '1234').trim();
    var err = document.getElementById('ownerLoginError');
    if (entered !== realPin) {
      err.textContent = 'Incorrect PIN. Access denied.';
      err.classList.remove('hidden');
      return;
    }
    unlocked = true;
    A.hideModal('ownerLoginModal');
    renderAdmin();
    A.showModal('ownerAdminModal');
  });

  document.getElementById('adminLogoutBtn').addEventListener('click', function () {
    unlocked = false;
    A.hideModal('ownerAdminModal');
    A.toast('Owner Panel locked.');
  });

  document.getElementById('adminSidebar').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-admin-tab]');
    if (!btn) return;
    activeTab = btn.getAttribute('data-admin-tab');
    renderAdmin();
    scrollAdminTop();
  });
})(window);
