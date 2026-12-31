/* Guest-facing Hotel Website App: Search Dates, Rooms, 50%/100% Online Booking, UPI QR, WhatsApp/SMS Alerts & In-Room Dining */
(function (global) {
  'use strict';

  var FOOD_CATEGORIES = [
    'All',
    'Breakfast',
    'Starters',
    'Main Course',
    'Biryani & Rice',
    'Breads',
    'Beverages',
    'Desserts'
  ];

  var ICON_SVGS = {
    waves: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/></svg>',
    utensils: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
    wifi: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
    car: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.3-4.6A2 2 0 0 0 13.9 4H10a2 2 0 0 0-1.8 1.1L6 10l-2.5 1.1C2.7 11.3 2 12.1 2 13v3c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
    shield: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    sun: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
  };

  function toISO(date) {
    var y = date.getFullYear();
    var m = String(date.getMonth() + 1).padStart(2, '0');
    var d = String(date.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }
  function addDays(iso, days) {
    var parts = iso.split('-').map(Number);
    var dt = new Date(parts[0], parts[1] - 1, parts[2] + days);
    return toISO(dt);
  }
  function todayISO() { return toISO(new Date()); }
  function calcNights(ci, co) {
    if (!ci || !co) return 0;
    var a = ci.split('-').map(Number);
    var b = co.split('-').map(Number);
    var diff = Math.round((new Date(b[0], b[1] - 1, b[2]) - new Date(a[0], a[1] - 1, a[2])) / 86400000);
    return diff > 0 ? diff : 0;
  }
  function fmtDate(iso) {
    if (!iso) return '-';
    var p = iso.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function fmtMoney(amount, sym) {
    sym = sym || (state && state.settings.currencySymbol) || '₹';
    var n = Math.round(Number(amount) || 0);
    return sym + (sym === '₹' ? n.toLocaleString('en-IN') : n.toLocaleString('en-US'));
  }
  function genId(prefix) {
    return prefix + '-' + Date.now().toString(36).slice(-4).toUpperCase() + Math.floor(100 + Math.random() * 900);
  }
  function cleanWaDigits(phone, cc) {
    var d = String(phone || '').replace(/\D/g, '');
    if (d.length === 10) return (cc || '91') + d;
    return d;
  }
  function openWhatsApp(phone, text, cc) {
    var target = cleanWaDigits(phone, cc);
    window.open('https://wa.me/' + target + '?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
  }
  function smsLink(phone, text, cc) {
    return 'sms:+' + cleanWaDigits(phone, cc) + '?body=' + encodeURIComponent(text);
  }
  function toast(msg) {
    var box = document.getElementById('toastContainer');
    if (!box) return;
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(function () { el.remove(); }, 280);
    }, 3200);
  }
  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast((label || 'Copied') + ': ' + text);
      }).catch(function () { fallbackCopy(text, label); });
    } else {
      fallbackCopy(text, label);
    }
  }
  function fallbackCopy(text, label) {
    var ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast((label || 'Copied') + '!'); } catch (e) {}
    ta.remove();
  }
  function showModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }
  function hideModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function applyTheme(theme) {
    if (!theme) return;
    var r = document.documentElement.style;
    r.setProperty('--primary', theme.primary || '#0F4C5C');
    r.setProperty('--primary-dark', theme.primaryDark || '#09323D');
    r.setProperty('--accent', theme.accent || '#D97724');
    r.setProperty('--accent-dark', theme.accentDark || '#B85E14');
    r.setProperty('--sand', theme.sand || '#FAF7F2');
    r.setProperty('--sand-deep', theme.sandDeep || '#F0EAE0');
  }

  var TIME_OPTIONS = [
    '06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM',
    '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
    '04:00 PM', '05:00 PM', '06:00 PM', '07:00 PM', '08:00 PM',
    '09:00 PM', '10:00 PM', 'Flexible / Late Arrival'
  ];

  function buildTimeOptionsHtml(selected) {
    var list = TIME_OPTIONS.slice();
    if (selected && list.indexOf(selected) === -1) list.unshift(selected);
    return list.map(function (t) {
      return '<option value="' + esc(t) + '"' + (t === selected ? ' selected' : '') + '>' + esc(t) + '</option>';
    }).join('');
  }

  // Silently notify client via Netlify Forms (built-in, reliable) + Web3Forms (works on any custom hosting) + optional FormSubmit
  function sendSilentClientEmail(subject, fields) {
    var s = state.settings;
    var tasks = [];

    // 1. Netlify Forms (works natively on *.netlify.app with zero DNS/CORS issues & sends to Gmail via Netlify Notifications!)
    try {
      var params = new URLSearchParams();
      params.append('form-name', 'hotel-bookings');
      params.append('event_type', fields['Event'] || subject);
      params.append('booking_id', fields['Booking ID'] || fields['Order ID'] || '-');
      params.append('status', fields['Status'] || 'CONFIRMED');
      params.append('guest_name', fields['Guest Name'] || fields['Guest'] || '-');
      params.append('guest_phone', fields['Guest Mobile'] || fields['Mobile'] || '-');
      params.append('guest_email', fields['Guest Email'] || '-');
      params.append('room_name', fields['Room'] || ('Room ' + (fields['Room Number'] || '-')));
      params.append('check_in_date', fields['Check-in Date'] || '-');
      params.append('check_in_time', fields['Check-in Timing'] || '-');
      params.append('check_out_date', fields['Check-out Date'] || '-');
      params.append('check_out_time', fields['Check-out Timing'] || '-');
      params.append('nights', fields['Nights'] || '-');
      params.append('guests', fields['Guests'] || '-');
      params.append('room_rent', fields['Room Rent'] || '-');
      params.append('gst_tax', fields['GST / Tax'] || '-');
      params.append('total_bill', fields['Total Bill'] || fields['Total'] || '-');
      params.append('payment_plan', fields['Payment Plan'] || fields['Payment'] || 'Pay at Hotel');
      params.append('paid_online', fields['Paid Online'] || '0');
      params.append('payable_at_hotel', fields['Payable at Hotel'] || '-');
      params.append('special_requests', fields['Special Requests'] || fields['Instructions'] || 'None');
      var summaryLines = [subject];
      Object.keys(fields).forEach(function (k) { summaryLines.push(k + ': ' + fields[k]); });
      params.append('summary', summaryLines.join('\n'));

      if (window.location.hostname.indexOf('netlify.app') !== -1 || window.location.protocol === 'https:') {
        tasks.push(
          fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString()
          }).then(function (res) { return res.ok; }).catch(function () { return false; })
        );
      }
    } catch (e) {}

    // 2. Web3Forms (free Cloudflare-backed Gmail delivery — works on Hostinger / GoDaddy / cPanel / localhost!)
    var w3Key = (s.web3formsAccessKey || '').trim();
    if (w3Key) {
      var w3Body = Object.assign({
        access_key: w3Key,
        subject: subject,
        from_name: s.hotelName + ' Booking System'
      }, fields);
      tasks.push(
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(w3Body)
        }).then(function (res) { return res.ok; }).catch(function () { return false; })
      );
    }

    if (!tasks.length) {
      var toEmail = (s.notificationEmail || '').trim();
      if (!toEmail || toEmail.indexOf('@') === -1) return Promise.resolve(false);
      var payload = Object.assign({ _subject: subject, _template: 'table', _captcha: 'false' }, fields);
      return fetch('https://formsubmit.co/ajax/' + toEmail, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) { return res.ok; }).catch(function () { return false; });
    }

    return Promise.all(tasks).then(function (results) {
      return results.some(Boolean);
    });
  }

  function notifyHotelSilently(eventType, booking) {
    var s = state.settings;
    var sym = s.currencySymbol;
    var isCancel = eventType === 'cancelled';
    var subject = (isCancel ? 'BOOKING CANCELLED: ' : 'NEW BOOKING CONFIRMED: ') +
      booking.id + ' - ' + booking.guestName + ' (' + s.hotelName + ')';

    sendSilentClientEmail(subject, {
      'Event': isCancel ? 'Booking Cancelled by Customer' : 'New Room Booking Confirmed',
      'Hotel': s.hotelName + ' ' + s.brandSubtitle,
      'Booking ID': booking.id,
      'Status': booking.status.toUpperCase(),
      'Guest Name': booking.guestName,
      'Guest Mobile': booking.guestPhone,
      'Guest Email': booking.guestEmail || 'Not provided',
      'Room': booking.roomName,
      'Check-in Date': fmtDate(booking.checkIn),
      'Check-in Timing': booking.checkInTime || s.checkInTime,
      'Check-out Date': fmtDate(booking.checkOut),
      'Check-out Timing': booking.checkOutTime || s.checkOutTime,
      'Nights': String(booking.nights),
      'Guests': booking.adults + ' Adults, ' + (booking.children || 0) + ' Children',
      'Room Rent': fmtMoney(booking.subtotal, sym),
      'GST / Tax': fmtMoney(booking.taxAmount, sym),
      'Total Bill': fmtMoney(booking.totalAmount, sym),
      'Payment Plan': booking.paymentPlan === 'pay_at_hotel' ? 'Pay at Hotel (₹0 Online)' : booking.paymentPlan,
      'Paid Online': fmtMoney(booking.paidAmount, sym),
      'Payable at Hotel': fmtMoney(booking.balanceDue, sym),
      'UTR / Ref': booking.transactionRef || 'N/A',
      'Special Requests': booking.specialRequests || 'None'
    });

    if (s.webhookUrl && s.webhookUrl.trim()) {
      fetch(s.webhookUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: isCancel ? 'booking_cancelled' : 'room_booking', hotelPhone: s.phone, hotelEmail: s.notificationEmail || s.email, booking: booking })
      }).catch(function () {});
    }
  }

  // App State
  var state = HotelStorage.load(global.DEFAULT_HOTEL_DATA);
  var ui = {
    checkIn: addDays(todayISO(), 1),
    checkInTime: state.settings.checkInTime || '12:00 PM',
    checkOut: addDays(todayISO(), 3),
    checkOutTime: state.settings.checkOutTime || '11:00 AM',
    adults: 2,
    children: 0,
    roomCategory: 'All',
    onlyAvailable: false,
    foodCategory: 'All',
    vegOnly: false,
    foodSearch: '',
    cart: {}, // itemId -> qty
    bookingDraft: null,
    confirmedBooking: null
  };

  function persist() {
    HotelStorage.save(state);
  }

  function countBookedUnitsForRange(roomId, ci, co) {
    if (!ci || !co) return 0;
    return (state.bookings || []).filter(function (b) {
      if (b.roomId !== roomId) return false;
      if (b.status === 'cancelled' || b.status === 'completed') return false;
      return ci < b.checkOut && co > b.checkIn;
    }).length;
  }

  function getRoomAvailability(room) {
    if (!room.available) return { ok: false, reason: 'Unavailable', left: 0 };
    var booked = countBookedUnitsForRange(room.id, ui.checkIn, ui.checkOut);
    var totalUnits = Math.max(1, Number(room.unitsAvailable) || 1);
    var left = Math.max(0, totalUnits - booked);
    if (left <= 0) return { ok: false, reason: 'Sold Out for Dates', left: 0 };
    return { ok: true, reason: left <= 2 ? 'Only ' + left + ' left' : 'Available', left: left };
  }

  function renderAll() {
    var s = state.settings;
    applyTheme(s.theme);
    document.title = s.hotelName + ' ' + s.brandSubtitle + ' — Book Rooms & Order Food';

    // Announcement
    var ann = document.getElementById('announcementBar');
    if (s.showAnnouncement && s.announcementText) {
      ann.classList.remove('hidden');
      ann.innerHTML =
        '<span>' + esc(s.announcementText) + '</span>' +
        '<span class="announcement-pill">Pay &amp; Alert: ' + esc(s.paymentNumber) + '</span>';
    } else {
      ann.classList.add('hidden');
    }

    // Brand
    var initial = (s.hotelName || 'H').trim().charAt(0).toUpperCase();
    document.getElementById('brandMark').textContent = initial;
    document.getElementById('brandName').textContent = s.hotelName;
    document.getElementById('brandSubtitle').textContent = s.brandSubtitle;
    document.getElementById('footerBrandMark').textContent = initial;
    document.getElementById('footerBrandName').textContent = s.hotelName;
    document.getElementById('footerBrandSub').textContent = s.brandSubtitle;

    // Hero
    document.getElementById('heroImg').src = HotelStorage.resolveImageSrc(s.heroImage);
    document.getElementById('heroStarBadge').textContent = s.starLabel;
    document.getElementById('heroEyebrow').textContent = s.heroEyebrow;
    document.getElementById('heroTitle').textContent = s.heroTitle + ' ';
    document.getElementById('heroHighlight').textContent = s.heroHighlight;
    document.getElementById('heroDescription').textContent = s.heroDescription;
    document.getElementById('heroPrimaryCta').textContent = s.heroCtaText || 'Explore Rooms';
    document.getElementById('heroPhoneText').textContent = s.phone;
    document.getElementById('heroCallLink').href = 'tel:+' + cleanWaDigits(s.phone, s.countryCode);

    // Search Bar Values
    var ciEl = document.getElementById('searchCheckIn');
    var coEl = document.getElementById('searchCheckOut');
    ciEl.min = todayISO();
    ciEl.value = ui.checkIn;
    coEl.min = addDays(ui.checkIn, 1);
    coEl.value = ui.checkOut;
    var ciTimeEl = document.getElementById('searchCheckInTime');
    var coTimeEl = document.getElementById('searchCheckOutTime');
    if (ciTimeEl) ciTimeEl.innerHTML = buildTimeOptionsHtml(ui.checkInTime || s.checkInTime);
    if (coTimeEl) coTimeEl.innerHTML = buildTimeOptionsHtml(ui.checkOutTime || s.checkOutTime);
    document.getElementById('searchAdults').value = String(ui.adults);
    document.getElementById('searchChildren').value = String(ui.children);
    renderSearchSummary();

    // Rooms
    renderRoomFilters();
    renderRooms();

    // Dining
    document.getElementById('roomServiceMeta').textContent =
      s.roomServiceHours + ' · ' + s.roomServiceNote;
    renderFoodFilters();
    renderFoodMenu();
    renderCartUI();

    // Amenities
    document.getElementById('amenitiesGrid').innerHTML = (state.amenities || []).map(function (a) {
      return (
        '<div class="amenity-card">' +
          '<div class="amenity-icon">' + (ICON_SVGS[a.icon] || ICON_SVGS.sun) + '</div>' +
          '<h3>' + esc(a.title) + '</h3>' +
          '<p>' + esc(a.description) + '</p>' +
        '</div>'
      );
    }).join('');

    // About
    document.getElementById('aboutImg').src = HotelStorage.resolveImageSrc(s.aboutImage);
    document.getElementById('aboutEyebrow').textContent = s.aboutEyebrow;
    document.getElementById('aboutTitle').textContent = s.aboutTitle;
    document.getElementById('aboutDescription').textContent = s.aboutDescription;
    document.getElementById('aboutStatsBar').innerHTML = (s.aboutStats || []).slice(0, 4).map(function (st) {
      return '<div class="stat-mini"><strong>' + esc(st.value) + '</strong><span>' + esc(st.label) + '</span></div>';
    }).join('');
    var advPct = Math.max(0, Math.min(100, Number(s.minAdvancePercent) || 0));
    document.getElementById('paymentPolicySummary').innerHTML = advPct <= 0
      ? 'You do <strong>not pay even ' + esc(s.currencySymbol) + '1 online</strong>! Book any room free right now, pay directly at the hotel on check-in, and our hotel instantly receives your booking alert on <strong>' + esc(s.phone) + '</strong>.'
      : 'Pay <strong>' + esc(advPct) + '% compulsory advance</strong> or <strong>100% full payment</strong> online via UPI / GPay / PhonePe / Paytm to <strong>' +
        esc(s.paymentNumber) + '</strong>. Hotel instantly receives your booking alert on <strong>' + esc(s.phone) + '</strong>.';

    // Reviews
    document.getElementById('reviewsGrid').innerHTML = (state.reviews || []).map(function (r) {
      var stars = '★'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 5)));
      return (
        '<article class="review-card">' +
          '<div class="review-stars">' + stars + '</div>' +
          '<p class="review-comment">“' + esc(r.comment) + '”</p>' +
          '<div class="review-author">' + esc(r.guestName) + '</div>' +
          '<div class="review-origin">' + esc(r.origin) + ' · ' + esc(r.stayLabel || 'Verified Guest') + '</div>' +
        '</article>'
      );
    }).join('');
    renderGoogleReviewQR();

    // Contact
    document.getElementById('contactDetailsList').innerHTML =
      '<div class="contact-item"><div class="contact-icon">📞</div><div><strong>Booking &amp; WhatsApp Mobile</strong><p>+91 ' + esc(s.phone) + '</p></div></div>' +
      '<div class="contact-item"><div class="contact-icon">💳</div><div><strong>Online Payment Number (UPI / GPay / PhonePe)</strong><p>' + esc(s.paymentNumber) + ' · <span style="font-weight:600;color:var(--muted);">' + esc(s.upiId) + '</span></p></div></div>' +
      '<div class="contact-item"><div class="contact-icon">✉️</div><div><strong>Email Desk</strong><p>' + esc(s.email) + '</p></div></div>' +
      '<div class="contact-item"><div class="contact-icon">📍</div><div><strong>Hotel Address</strong><p>' + esc(s.address) + ', ' + esc(s.cityRegion) + '</p></div></div>' +
      '<div class="contact-item"><div class="contact-icon">🕐</div><div><strong>Check-in / Check-out</strong><p>Check-in: ' + esc(s.checkInTime) + ' · Check-out: ' + esc(s.checkOutTime) + '</p></div></div>';

    document.getElementById('contactCallBtn').href = 'tel:+' + cleanWaDigits(s.phone, s.countryCode);
    var mapQ = encodeURIComponent(s.mapsEmbedQuery || (s.address + ' ' + s.cityRegion));
    document.getElementById('mapIframe').src = 'https://maps.google.com/maps?q=' + mapQ + '&t=&z=13&ie=UTF8&iwloc=&output=embed';

    // Footer
    document.getElementById('footerTagline').textContent = s.tagline;
    document.getElementById('footerCancelPolicy').textContent = s.cancellationPolicy;
    document.getElementById('footerBookingInfo').innerHTML =
      '<li>Mobile: <strong>' + esc(s.phone) + '</strong></li>' +
      '<li>Payment UPI: <strong>' + esc(s.upiId) + '</strong></li>' +
      '<li>Check-in: ' + esc(s.checkInTime) + '</li>' +
      '<li>Check-out: ' + esc(s.checkOutTime) + '</li>';
    document.getElementById('footerCopyright').textContent = s.footerCopyright;
    var advPct = Math.max(0, Number(s.minAdvancePercent) || 0);
    document.getElementById('footerPaymentNote').textContent = advPct <= 0
      ? '₹0 Online Payment · Pay at Hotel · Alert No: ' + s.phone
      : 'Min. ' + advPct + '% advance online · Payment & Alert No: ' + s.paymentNumber;
  }

  function getGoogleReviewUrl() {
    var s = state.settings;
    if (s.googleReviewUrl && s.googleReviewUrl.trim()) return s.googleReviewUrl.trim();
    var q = encodeURIComponent(s.mapsEmbedQuery || (s.hotelName + ' ' + s.cityRegion));
    return 'https://www.google.com/maps/search/?api=1&query=' + q;
  }

  function downloadReviewPosterPng(urlOverride) {
    var s = state.settings;
    var url = (urlOverride && urlOverride.trim()) || getGoogleReviewUrl();
    if (!global.HotelQR) { toast('QR generator unavailable.'); return; }
    var mat = global.HotelQR.encode(url);
    var count = mat.length;
    var W = 900, H = 1140;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    // Background & rounded border card
    ctx.fillStyle = s.theme && s.theme.primaryDark ? s.theme.primaryDark : '#09323D';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(42, 42, W - 84, H - 84, 34) : ctx.rect(42, 42, W - 84, H - 84);
    ctx.fill();

    // Hotel Name
    ctx.textAlign = 'center';
    ctx.fillStyle = s.theme && s.theme.primaryDark ? s.theme.primaryDark : '#09323D';
    ctx.font = 'bold 50px Georgia, serif';
    ctx.fillText(s.hotelName || 'Hotel', W / 2, 138);
    ctx.fillStyle = s.theme && s.theme.accentDark ? s.theme.accentDark : '#B85E14';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText((s.brandSubtitle || 'RESORT & SUITES').toUpperCase(), W / 2, 178);

    // Stars
    ctx.fillStyle = '#E3921B';
    ctx.font = '48px system-ui, sans-serif';
    ctx.fillText('★ ★ ★ ★ ★', W / 2, 246);

    // Headline
    ctx.fillStyle = '#16242B';
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText('Loved your stay with us?', W / 2, 304);
    ctx.fillStyle = '#586A73';
    ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Scan below to leave a Google Maps review', W / 2, 344);

    // Crisp QR Matrix
    var qrArea = 500;
    var quiet = 4;
    var totalMods = count + quiet * 2;
    var cell = Math.floor(qrArea / totalMods);
    var actualQr = cell * totalMods;
    var qrX = Math.floor((W - actualQr) / 2);
    var qrY = 390;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX - 16, qrY - 16, actualQr + 32, actualQr + 32);
    ctx.fillStyle = '#000000';
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (mat[r][c]) {
          ctx.fillRect(qrX + (c + quiet) * cell, qrY + (r + quiet) * cell, cell, cell);
        }
      }
    }

    // Footer instruction
    ctx.fillStyle = s.theme && s.theme.primary ? s.theme.primary : '#0F4C5C';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('OPEN PHONE CAMERA OR GOOGLE LENS', W / 2, qrY + actualQr + 68);
    ctx.fillStyle = '#586A73';
    ctx.font = '21px system-ui, sans-serif';
    ctx.fillText('Thank you for supporting ' + (s.hotelName || 'our hotel') + '!', W / 2, qrY + actualQr + 110);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('Call / WhatsApp: ' + (s.phone || ''), W / 2, H - 78);

    var a = document.createElement('a');
    a.download = (s.hotelName || 'hotel').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-google-review-qr.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    toast('Printable Google Review QR poster downloaded!');
  }

  function printReviewPoster(urlOverride) {
    var s = state.settings;
    var url = (urlOverride && urlOverride.trim()) || getGoogleReviewUrl();
    var svg = global.HotelQR ? global.HotelQR.renderSVG(url, 320, '#000000', '#FFFFFF') : '';
    var win = window.open('', '_blank', 'width=640,height=820');
    if (!win) { toast('Please allow popups to print the QR standee.'); return; }
    win.document.write(
      '<!doctype html><html><head><title>Google Review QR — ' + esc(s.hotelName) + '</title>' +
      '<style>body{font-family:system-ui,-apple-system,sans-serif;text-align:center;padding:36px;color:#09323D;margin:0;background:#fff;}' +
      '.card{max-width:460px;margin:0 auto;border:6px solid ' + esc(s.theme.primary || '#0F4C5C') + ';border-radius:26px;padding:36px 28px;}' +
      'h1{font-family:Georgia,serif;font-size:32px;margin:0 0 4px;}.sub{letter-spacing:0.16em;text-transform:uppercase;font-size:12px;color:' + esc(s.theme.accentDark || '#B85E14') + ';font-weight:700;}' +
      '.stars{color:#E3921B;font-size:34px;letter-spacing:6px;margin:14px 0 8px;}.qr{display:inline-block;padding:16px;border:2px solid #E5DED2;border-radius:18px;margin:16px 0;}' +
      'p{color:#586A73;font-size:15px;margin:6px 0;}@media print{button{display:none;}}</style></head><body>' +
      '<div class="card"><h1>' + esc(s.hotelName) + '</h1><div class="sub">' + esc(s.brandSubtitle) + '</div>' +
      '<div class="stars">★★★★★</div><h2 style="margin:6px 0;font-size:22px;">Loved your stay?</h2>' +
      '<p>Scan this QR code with your phone camera to review us on <strong>Google Maps</strong>.</p>' +
      '<div class="qr">' + svg + '</div>' +
      '<p style="font-weight:700;color:#09323D;">Thank you for visiting us!</p>' +
      '<p style="font-size:12px;">Contact: ' + esc(s.phone) + '</p>' +
      '<button onclick="window.print()" style="margin-top:16px;padding:10px 22px;background:#0F4C5C;color:#fff;border:0;border-radius:99px;font-weight:700;cursor:pointer;">Print Standee</button>' +
      '</div></body></html>'
    );
    win.document.close();
  }

  function renderGoogleReviewQR() {
    var box = document.getElementById('googleReviewQrCard');
    if (!box) return;
    var s = state.settings;
    var url = getGoogleReviewUrl();
    var qrSvg = global.HotelQR ? global.HotelQR.renderSVG(url, 200, '#000000', '#FFFFFF') : '';
    box.innerHTML =
      '<div class="review-qr-visual">' +
        qrSvg +
        '<div class="review-qr-caption">Scan for Google Review</div>' +
      '</div>' +
      '<div class="review-qr-content">' +
        '<div class="review-qr-stars">★★★★★</div>' +
        '<h3>Enjoyed Your Stay? Scan to Review Us on Google Maps!</h3>' +
        '<p>Point your phone camera or Google Lens at this QR code to open our <strong>Google Maps review page</strong> and share your experience with future tourists. Takes less than 30 seconds!</p>' +
        '<div class="flex-gap">' +
          '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="btn btn-accent">Write a Google Review →</a>' +
          '<button type="button" id="downloadReviewQrBtn" class="btn btn-primary btn-sm">Download QR Poster (PNG)</button>' +
          '<button type="button" id="printReviewQrBtn" class="btn btn-outline btn-sm">Print Desk Standee</button>' +
        '</div>' +
        '<div class="review-qr-url-note">Links to: <strong>' + esc(url) + '</strong></div>' +
      '</div>';

    document.getElementById('downloadReviewQrBtn').addEventListener('click', function () { downloadReviewPosterPng(); });
    document.getElementById('printReviewQrBtn').addEventListener('click', function () { printReviewPoster(); });
  }

  function renderSearchSummary() {
    var nights = calcNights(ui.checkIn, ui.checkOut);
    var openRooms = state.rooms.filter(function (r) { return getRoomAvailability(r).ok; }).length;
    var advPct = Math.max(0, Number(state.settings.minAdvancePercent) || 0);
    var payNote = advPct <= 0
      ? '<strong>' + esc(state.settings.currencySymbol) + '0 online payment</strong> — Pay at hotel'
      : '<strong>' + advPct + '% advance</strong> locks your room';
    document.getElementById('searchSummaryPill').innerHTML =
      '<span>Selected stay: <strong>' + esc(fmtDate(ui.checkIn)) + ' (' + esc(ui.checkInTime) + ') → ' + esc(fmtDate(ui.checkOut)) +
      ' (' + esc(ui.checkOutTime) + ') · ' + nights + ' night' + (nights === 1 ? '' : 's') + '</strong> · ' + ui.adults + ' Adults' +
      (ui.children ? ', ' + ui.children + ' Children' : '') + '</span>' +
      '<span><strong>' + openRooms + ' of ' + state.rooms.length + '</strong> room types ready to book · ' + payNote + '</span>';
  }

  function renderRoomFilters() {
    var cats = ['All'];
    state.rooms.forEach(function (r) {
      if (r.category && cats.indexOf(r.category) === -1) cats.push(r.category);
    });
    document.getElementById('roomFilterChips').innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip' + (ui.roomCategory === c ? ' active' : '') + '" data-room-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
  }

  function renderRooms() {
    var s = state.settings;
    var nights = Math.max(1, calcNights(ui.checkIn, ui.checkOut));
    var list = state.rooms.filter(function (r) {
      if (ui.roomCategory !== 'All' && r.category !== ui.roomCategory) return false;
      if (ui.onlyAvailable && !getRoomAvailability(r).ok) return false;
      return true;
    });

    if (!list.length) {
      document.getElementById('roomsGrid').innerHTML =
        '<div class="summary-box" style="grid-column: 1 / -1; text-align:center; padding: 2.5rem;">No rooms match this filter right now. Try switching category or dates.</div>';
      return;
    }

    document.getElementById('roomsGrid').innerHTML = list.map(function (room) {
      var av = getRoomAvailability(room);
      var imgs = (room.images && room.images.length) ? room.images : ['images/room-deluxe.jpg'];
      var cover = HotelStorage.resolveImageSrc(imgs[0]);
      var estSub = room.pricePerNight * nights;
      var estTotal = estSub + (estSub * (Number(s.taxPercent) || 0)) / 100;
      var advPct = Math.max(0, Number(s.minAdvancePercent) || 0);
      var estHalf = Math.round((estTotal * advPct) / 100);
      var roomPayNote = advPct <= 0
        ? 'Book ' + fmtMoney(0) + ' online · Pay at hotel'
        : 'Book ' + nights + ' night' + (nights > 1 ? 's' : '') + ' · Pay from ' + fmtMoney(estHalf) + ' (' + advPct + '%)';
      var overCap = (ui.adults + ui.children) > room.maxGuests;

      return (
        '<article class="room-card' + (av.ok ? '' : ' unavailable') + '">' +
          '<div class="room-media" data-view-room="' + esc(room.id) + '">' +
            '<img src="' + esc(cover) + '" alt="' + esc(room.name) + '" loading="lazy" />' +
            (room.badge ? '<span class="room-badge">' + esc(room.badge) + '</span>' : '') +
            '<span class="room-status-pill ' + (av.ok ? 'status-open' : 'status-closed') + '">' + (av.ok ? '● ' + esc(av.reason) : '● ' + esc(av.reason)) + '</span>' +
            (!av.ok ? '<div class="room-sold-overlay">' + esc(av.reason) + '</div>' : '') +
            (imgs.length > 1 ? '<span class="room-photo-count">📷 ' + imgs.length + ' photos</span>' : '') +
          '</div>' +
          '<div class="room-body">' +
            '<div class="room-cat">' + esc(room.category) + '</div>' +
            '<h3 class="room-title">' + esc(room.name) + '</h3>' +
            '<p class="room-tagline">' + esc(room.tagline) + '</p>' +
            '<div class="room-meta">' +
              '<span>🛏 ' + esc(room.bedType) + '</span>' +
              '<span>👥 Up to ' + esc(room.maxGuests) + ' Guests</span>' +
              '<span>📐 ' + esc(room.sizeSqFt) + ' sq.ft</span>' +
              '<span>🌄 ' + esc(room.viewType) + '</span>' +
            '</div>' +
            (overCap ? '<div class="alert-box alert-warn" style="padding:0.45rem 0.7rem; font-size:0.78rem;">Fits up to ' + room.maxGuests + ' guests (you selected ' + (ui.adults + ui.children) + ').</div>' : '') +
            '<div class="amenity-tags">' +
              (room.amenities || []).slice(0, 6).map(function (am) {
                return '<span class="amenity-tag">' + esc(am) + '</span>';
              }).join('') +
            '</div>' +
            '<div class="room-footer">' +
              '<div>' +
                (room.originalPrice && room.originalPrice > room.pricePerNight
                  ? '<span class="price-old">' + fmtMoney(room.originalPrice) + '</span>'
                  : '') +
                '<div><span class="price-now">' + fmtMoney(room.pricePerNight) + '</span> <span class="price-unit">/ night</span></div>' +
                '<div class="price-advance-note">' + roomPayNote + '</div>' +
              '</div>' +
              '<div class="room-actions">' +
                '<button type="button" class="btn btn-outline btn-sm" data-view-room="' + esc(room.id) + '">Details</button>' +
                '<button type="button" class="btn btn-primary btn-sm" data-book-room="' + esc(room.id) + '"' + (av.ok ? '' : ' disabled') + '>' +
                  (av.ok ? 'Book Now' : 'Unavailable') +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function openRoomDetail(roomId) {
    var room = state.rooms.find(function (r) { return r.id === roomId; });
    if (!room) return;
    var av = getRoomAvailability(room);
    var imgs = (room.images && room.images.length) ? room.images : ['images/room-deluxe.jpg'];
    var activeSrc = HotelStorage.resolveImageSrc(imgs[0]);
    document.getElementById('detailRoomTitle').textContent = room.name;
    document.getElementById('detailRoomBody').innerHTML =
      '<div class="gallery-main"><img id="galleryActiveImg" src="' + esc(activeSrc) + '" alt="' + esc(room.name) + '" /></div>' +
      (imgs.length > 1
        ? '<div class="gallery-thumbs mb-2">' + imgs.map(function (ref, i) {
            var src = HotelStorage.resolveImageSrc(ref);
            return '<img src="' + esc(src) + '" alt="Room photo ' + (i + 1) + '" class="' + (i === 0 ? 'active' : '') + '" data-gallery-idx="' + i + '" />';
          }).join('') + '</div>'
        : '') +
      '<div class="flex-between mb-1">' +
        '<span class="room-cat">' + esc(room.category) + ' · ' + esc(room.viewType) + '</span>' +
        '<span class="room-status-pill ' + (av.ok ? 'status-open' : 'status-closed') + '" style="position:static;">' + (av.ok ? '● ' + esc(av.reason) : '● ' + esc(av.reason)) + '</span>' +
      '</div>' +
      '<p style="color:var(--muted); margin: 0.3rem 0 1rem;">' + esc(room.description) + '</p>' +
      '<div class="room-meta">' +
        '<span>🛏 ' + esc(room.bedType) + '</span>' +
        '<span>👥 Max ' + esc(room.maxGuests) + ' Guests</span>' +
        '<span>📐 ' + esc(room.sizeSqFt) + ' sq.ft</span>' +
        '<span>🏠 ' + esc(room.unitsAvailable) + ' unit(s)</span>' +
      '</div>' +
      '<h4 style="margin:0.8rem 0 0.5rem; font-size:0.9rem;">Room Amenities</h4>' +
      '<div class="amenity-tags">' + (room.amenities || []).map(function (a) {
        return '<span class="amenity-tag">✓ ' + esc(a) + '</span>';
      }).join('') + '</div>' +
      '<div class="flex-between mt-3" style="padding-top:1rem; border-top:1px solid var(--line);">' +
        '<div><span class="price-now">' + fmtMoney(room.pricePerNight) + '</span> <span class="price-unit">/ night + ' + state.settings.taxPercent + '% GST</span></div>' +
        '<button type="button" class="btn btn-accent" id="detailBookNowBtn"' + (av.ok ? '' : ' disabled') + '>' +
          (av.ok ? 'Reserve This Room →' : 'Currently Unavailable') +
        '</button>' +
      '</div>';

    document.querySelectorAll('#detailRoomBody [data-gallery-idx]').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        var idx = Number(thumb.getAttribute('data-gallery-idx'));
        document.getElementById('galleryActiveImg').src = HotelStorage.resolveImageSrc(imgs[idx]);
        document.querySelectorAll('#detailRoomBody [data-gallery-idx]').forEach(function (t) { t.classList.remove('active'); });
        thumb.classList.add('active');
      });
    });
    var btn = document.getElementById('detailBookNowBtn');
    if (btn && av.ok) {
      btn.addEventListener('click', function () {
        hideModal('roomDetailModal');
        startBooking(room.id);
      });
    }
    showModal('roomDetailModal');
  }

  /* ================= 3-Step Room Booking Flow ================= */
  function startBooking(roomId) {
    var room = state.rooms.find(function (r) { return r.id === roomId; });
    if (!room) return;
    if (!getRoomAvailability(room).ok) {
      toast('Sorry, this room is currently unavailable for the selected dates.');
      return;
    }
    var nights = Math.max(1, calcNights(ui.checkIn, ui.checkOut));
    var advPct = Math.max(0, Number(state.settings.minAdvancePercent) || 0);
    ui.bookingDraft = {
      step: 1,
      roomId: room.id,
      roomName: room.name,
      roomRate: room.pricePerNight,
      checkIn: ui.checkIn,
      checkInTime: ui.checkInTime || state.settings.checkInTime || '12:00 PM',
      checkOut: calcNights(ui.checkIn, ui.checkOut) > 0 ? ui.checkOut : addDays(ui.checkIn, 1),
      checkOutTime: ui.checkOutTime || state.settings.checkOutTime || '11:00 AM',
      nights: nights,
      adults: Math.min(ui.adults, room.maxGuests),
      children: ui.children,
      guestName: '',
      guestPhone: '',
      guestEmail: '',
      specialRequests: '',
      paymentPlan: advPct <= 0 ? 'pay_at_hotel' : 'half',
      paymentMethod: advPct <= 0 ? 'Pay at Hotel (₹0 Online)' : 'GPay / PhonePe / Paytm (UPI)',
      transactionRef: ''
    };
    ui.confirmedBooking = null;
    renderBookingModal();
    showModal('bookingModal');
  }

  function calcBookingTotals(d) {
    var nights = Math.max(1, calcNights(d.checkIn, d.checkOut));
    var subtotal = d.roomRate * nights;
    var taxPct = Number(state.settings.taxPercent) || 0;
    var taxAmount = Math.round((subtotal * taxPct) / 100);
    var totalAmount = subtotal + taxAmount;
    var advPct = Math.max(0, Math.min(100, Number(state.settings.minAdvancePercent) || 0));
    var halfAmount = Math.round((totalAmount * advPct) / 100);
    var paidAmount = d.paymentPlan === 'pay_at_hotel' ? 0 : (d.paymentPlan === 'full' ? totalAmount : halfAmount);
    var balanceDue = Math.max(0, totalAmount - paidAmount);
    return {
      nights: nights,
      subtotal: subtotal,
      taxPct: taxPct,
      taxAmount: taxAmount,
      totalAmount: totalAmount,
      advPct: advPct,
      halfAmount: halfAmount,
      paidAmount: paidAmount,
      balanceDue: balanceDue
    };
  }

  function renderBookingSteps(step, freeMode) {
    var labels = freeMode
      ? ['1. Stay & Guest Details', '2. Confirm Free Booking']
      : ['1. Stay & Guest', '2. Half / Full Plan', '3. Pay Online'];
    return '<div class="steps-bar" style="grid-template-columns: repeat(' + labels.length + ', 1fr);">' + labels.map(function (lb, i) {
      var n = i + 1;
      var cls = n === step ? 'active' : (n < step ? 'done' : '');
      return '<div class="step-pill ' + cls + '">' + lb + '</div>';
    }).join('') + '</div>';
  }

  function renderBookingModal() {
    var body = document.getElementById('bookingModalBody');
    var title = document.getElementById('bookingModalTitle');
    var s = state.settings;

    if (ui.confirmedBooking) {
      var b = ui.confirmedBooking;
      var isCancelled = b.status === 'cancelled';
      var ciT = b.checkInTime || s.checkInTime;
      var coT = b.checkOutTime || s.checkOutTime;
      title.textContent = isCancelled ? 'Booking Cancelled' : 'Booking Confirmed!';
      body.innerHTML =
        (isCancelled
          ? '<div class="alert-box alert-danger" style="text-align:center;">❌ Booking <strong>' + esc(b.id) + '</strong> has been cancelled. Your room dates are now released.</div>'
          : '<div style="text-align:center; padding: 0.4rem 0 1rem;">' +
              '<div style="width:62px;height:62px;border-radius:999px;background:#DCFCE7;color:#15803D;display:inline-grid;place-items:center;font-size:2rem;font-weight:800;margin-bottom:0.55rem;">✓</div>' +
              '<h3 style="margin:0 0 0.25rem; font-family:var(--font-serif); color:var(--primary-dark);">Your Booking is Confirmed!</h3>' +
              '<div class="text-sm text-muted">Thank you, <strong>' + esc(b.guestName) + '</strong>! Please save or print your booking bill below.</div>' +
            '</div>'
        ) +
        '<div class="receipt-voucher print-area">' +
          '<div class="flex-between mb-2" style="padding-bottom:0.7rem; border-bottom:1px dashed var(--line);">' +
            '<div><h3 style="margin:0; font-family:var(--font-serif); color:var(--primary-dark); font-size:1.2rem;">' + esc(s.hotelName) + '</h3>' +
            '<div class="text-xs text-muted">' + esc(s.cityRegion) + ' · Phone: ' + esc(s.phone) + '</div></div>' +
            '<div style="text-align:right;">' +
              '<span class="status-badge ' + (isCancelled ? 'badge-cancelled' : 'badge-confirmed') + '">' + (isCancelled ? 'CANCELLED' : 'CONFIRMED') + '</span>' +
              '<div class="fw-700" style="color:var(--primary-dark); font-size:0.95rem; margin-top:2px;">#' + esc(b.id) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="summary-box">' +
            '<div class="summary-row"><span>Guest Name</span><strong>' + esc(b.guestName) + '</strong></div>' +
            '<div class="summary-row"><span>Mobile</span><strong>' + esc(b.guestPhone) + '</strong></div>' +
            '<div class="summary-row"><span>Room</span><strong>' + esc(b.roomName) + ' (' + b.nights + ' Night' + (b.nights > 1 ? 's' : '') + ')</strong></div>' +
            '<div class="summary-row"><span>Check-in</span><strong>' + esc(fmtDate(b.checkIn)) + ' · ' + esc(ciT) + '</strong></div>' +
            '<div class="summary-row"><span>Check-out</span><strong>' + esc(fmtDate(b.checkOut)) + ' · ' + esc(coT) + '</strong></div>' +
            '<div class="summary-row"><span>Guests</span><strong>' + b.adults + ' Adults' + (b.children ? ', ' + b.children + ' Children' : '') + '</strong></div>' +
            '<div class="summary-row"><span>Room Rent (' + esc(fmtMoney(b.roomRate)) + ' × ' + b.nights + ')</span><strong>' + fmtMoney(b.subtotal) + '</strong></div>' +
            '<div class="summary-row"><span>GST / Taxes</span><strong>' + fmtMoney(b.taxAmount) + '</strong></div>' +
            '<div class="summary-row" style="color:var(--success);"><span>Paid Online</span><strong>' + fmtMoney(b.paidAmount) + '</strong></div>' +
            '<div class="summary-row total"><span>' + (isCancelled ? 'Total Bill (Cancelled)' : 'Pay at Hotel on Check-in') + '</span><span>' + fmtMoney(isCancelled ? 0 : b.balanceDue) + '</span></div>' +
          '</div>' +
          '<div class="text-xs text-muted mt-1" style="text-align:center;">Official Reservation Bill · Please show Booking ID <strong>' + esc(b.id) + '</strong> at reception.</div>' +
        '</div>' +
        '<div class="flex-between mt-2 no-print">' +
          '<div class="flex-gap">' +
            '<button type="button" id="bkPrintBtn" class="btn btn-outline btn-sm">🖨 Print / Save Bill</button>' +
            (!isCancelled ? '<button type="button" id="bkCancelBookingBtn" class="btn btn-danger btn-sm">Cancel Booking</button>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-close="bookingModal">Done</button>' +
        '</div>';

      document.getElementById('bkPrintBtn').addEventListener('click', function () { window.print(); });
      var cancelBtn = document.getElementById('bkCancelBookingBtn');
      if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
          if (!confirm('Are you sure you want to cancel booking ' + b.id + '?')) return;
          b.status = 'cancelled';
          var stored = state.bookings.find(function (x) { return x.id === b.id; });
          if (stored) stored.status = 'cancelled';
          persist();
          renderRooms();
          renderSearchSummary();
          notifyHotelSilently('cancelled', b);
          renderBookingModal();
          toast('Booking ' + b.id + ' cancelled.');
        });
      }
      return;
    }

    var d = ui.bookingDraft;
    var room = state.rooms.find(function (r) { return r.id === d.roomId; });
    var t = calcBookingTotals(d);
    var freeMode = t.advPct <= 0;
    title.textContent = 'Reserve: ' + d.roomName;

    if (d.step === 1) {
      body.innerHTML =
        renderBookingSteps(1, freeMode) +
        '<div class="form-grid-2 mb-2">' +
          '<div class="field-group"><label class="field-label">Check-in Date *</label><input id="bkCI" type="date" class="input" min="' + todayISO() + '" value="' + esc(d.checkIn) + '" required /></div>' +
          '<div class="field-group"><label class="field-label">Check-in Timing *</label><select id="bkCITime" class="select">' + buildTimeOptionsHtml(d.checkInTime || s.checkInTime) + '</select></div>' +
          '<div class="field-group"><label class="field-label">Check-out Date *</label><input id="bkCO" type="date" class="input" min="' + addDays(d.checkIn, 1) + '" value="' + esc(d.checkOut) + '" required /></div>' +
          '<div class="field-group"><label class="field-label">Check-out Timing *</label><select id="bkCOTime" class="select">' + buildTimeOptionsHtml(d.checkOutTime || s.checkOutTime) + '</select></div>' +
          '<div class="field-group"><label class="field-label">Adults (max ' + room.maxGuests + ')</label><select id="bkAdults" class="select">' +
            [1,2,3,4,5,6].filter(function(n){ return n <= room.maxGuests; }).map(function(n){
              return '<option value="' + n + '"' + (d.adults === n ? ' selected' : '') + '>' + n + ' Adult' + (n > 1 ? 's' : '') + '</option>';
            }).join('') +
          '</select></div>' +
          '<div class="field-group"><label class="field-label">Children</label><select id="bkChildren" class="select">' +
            [0,1,2,3].map(function(n){
              return '<option value="' + n + '"' + (d.children === n ? ' selected' : '') + '>' + n + ' Child' + (n === 1 ? '' : 'ren') + '</option>';
            }).join('') +
          '</select></div>' +
          '<div class="field-group"><label class="field-label">Full Name *</label><input id="bkName" type="text" class="input" placeholder="e.g. Rahul Sharma" value="' + esc(d.guestName) + '" required /></div>' +
          '<div class="field-group"><label class="field-label">Mobile Number *</label><input id="bkPhone" type="tel" class="input" placeholder="10-digit mobile number" value="' + esc(d.guestPhone) + '" required /></div>' +
          '<div class="field-group" style="grid-column: 1 / -1;"><label class="field-label">Email (optional)</label><input id="bkEmail" type="email" class="input" placeholder="you@example.com" value="' + esc(d.guestEmail) + '" /></div>' +
          '<div class="field-group" style="grid-column: 1 / -1;"><label class="field-label">Special Requests (early check-in, extra bed, food, etc.)</label><textarea id="bkReq" class="textarea" placeholder="Optional note for hotel...">' + esc(d.specialRequests) + '</textarea></div>' +
        '</div>' +
        '<div id="bkStep1Err" class="alert-box alert-danger hidden"></div>' +
        '<div class="summary-box mb-2">' +
          '<div class="summary-row"><span>' + esc(fmtMoney(d.roomRate)) + ' × ' + t.nights + ' night' + (t.nights > 1 ? 's' : '') + '</span><strong>' + fmtMoney(t.subtotal) + '</strong></div>' +
          '<div class="summary-row"><span>Taxes &amp; GST (' + t.taxPct + '%)</span><strong>' + fmtMoney(t.taxAmount) + '</strong></div>' +
          '<div class="summary-row total"><span>Total Stay Bill</span><span>' + fmtMoney(t.totalAmount) + '</span></div>' +
        '</div>' +
        '<div class="flex-between">' +
          '<button type="button" class="btn btn-outline" data-close="bookingModal">Cancel</button>' +
          '<button type="button" id="bkToStep2" class="btn btn-primary">' + (freeMode ? 'Review Free Booking →' : 'Choose Payment Plan →') + '</button>' +
        '</div>';

      document.getElementById('bkCI').addEventListener('change', function (e) {
        d.checkIn = e.target.value;
        if (calcNights(d.checkIn, d.checkOut) <= 0) d.checkOut = addDays(d.checkIn, 1);
        d.checkInTime = document.getElementById('bkCITime').value;
        d.checkOutTime = document.getElementById('bkCOTime').value;
        d.guestName = document.getElementById('bkName').value;
        d.guestPhone = document.getElementById('bkPhone').value;
        d.guestEmail = document.getElementById('bkEmail').value;
        d.specialRequests = document.getElementById('bkReq').value;
        renderBookingModal();
      });
      document.getElementById('bkCO').addEventListener('change', function (e) {
        d.checkOut = e.target.value;
        d.checkInTime = document.getElementById('bkCITime').value;
        d.checkOutTime = document.getElementById('bkCOTime').value;
        d.guestName = document.getElementById('bkName').value;
        d.guestPhone = document.getElementById('bkPhone').value;
        d.guestEmail = document.getElementById('bkEmail').value;
        d.specialRequests = document.getElementById('bkReq').value;
        renderBookingModal();
      });
      document.getElementById('bkCITime').addEventListener('change', function (e) { d.checkInTime = e.target.value; });
      document.getElementById('bkCOTime').addEventListener('change', function (e) { d.checkOutTime = e.target.value; });
      document.getElementById('bkToStep2').addEventListener('click', function () {
        d.checkInTime = document.getElementById('bkCITime').value;
        d.checkOutTime = document.getElementById('bkCOTime').value;
        d.guestName = document.getElementById('bkName').value.trim();
        d.guestPhone = document.getElementById('bkPhone').value.trim();
        d.guestEmail = document.getElementById('bkEmail').value.trim();
        d.specialRequests = document.getElementById('bkReq').value.trim();
        d.adults = Number(document.getElementById('bkAdults').value);
        d.children = Number(document.getElementById('bkChildren').value);
        var err = document.getElementById('bkStep1Err');
        if (calcNights(d.checkIn, d.checkOut) <= 0) {
          err.textContent = 'Check-out date must be after check-in date.';
          err.classList.remove('hidden'); return;
        }
        if (!d.guestName || d.guestName.length < 2) {
          err.textContent = 'Please enter your full name.';
          err.classList.remove('hidden'); return;
        }
        if (d.guestPhone.replace(/\D/g, '').length < 10) {
          err.textContent = 'Please enter a valid 10-digit mobile number.';
          err.classList.remove('hidden'); return;
        }
        var booked = countBookedUnitsForRange(d.roomId, d.checkIn, d.checkOut);
        if (booked >= Math.max(1, Number(room.unitsAvailable) || 1)) {
          err.textContent = 'Sorry, all units of this room are already booked for those dates.';
          err.classList.remove('hidden'); return;
        }
        d.step = 2;
        renderBookingModal();
      });
    } else if (d.step === 2 && freeMode) {
      body.innerHTML =
        renderBookingSteps(2, true) +
        '<div class="alert-box alert-success">' +
          '<strong>No Online Payment Required!</strong> You do not have to pay even <strong>' + fmtMoney(0) + ' / ' + esc(state.settings.currencySymbol) + '1 online</strong>. Confirm your stay now for free and pay directly at the hotel on check-in.' +
        '</div>' +
        '<div class="summary-box mb-2">' +
          '<div class="summary-row"><span>Guest Name</span><strong>' + esc(d.guestName) + '</strong></div>' +
          '<div class="summary-row"><span>Guest Mobile</span><strong>' + esc(d.guestPhone) + '</strong></div>' +
          '<div class="summary-row"><span>Room</span><strong>' + esc(d.roomName) + '</strong></div>' +
          '<div class="summary-row"><span>Check-in</span><strong>' + esc(fmtDate(d.checkIn)) + ' · ' + esc(d.checkInTime || s.checkInTime) + '</strong></div>' +
          '<div class="summary-row"><span>Check-out</span><strong>' + esc(fmtDate(d.checkOut)) + ' · ' + esc(d.checkOutTime || s.checkOutTime) + '</strong></div>' +
          '<div class="summary-row"><span>Guests</span><strong>' + d.adults + ' Adults' + (d.children ? ', ' + d.children + ' Children' : '') + ' · ' + t.nights + ' night' + (t.nights > 1 ? 's' : '') + '</strong></div>' +
          '<div class="summary-row"><span>Room Rent (' + t.nights + ' nights)</span><strong>' + fmtMoney(t.subtotal) + '</strong></div>' +
          '<div class="summary-row"><span>Taxes &amp; GST (' + t.taxPct + '%)</span><strong>' + fmtMoney(t.taxAmount) + '</strong></div>' +
          '<div class="summary-row" style="color:var(--success);"><span>Pay Online Today</span><strong>' + fmtMoney(0) + ' (FREE)</strong></div>' +
          '<div class="summary-row total"><span>Pay at Hotel on Check-in</span><span>' + fmtMoney(t.totalAmount) + '</span></div>' +
        '</div>' +
        '<div class="flex-between">' +
          '<button type="button" id="bkBack1" class="btn btn-outline">← Back</button>' +
          '<button type="button" id="bkConfirmFreeBtn" class="btn btn-accent btn-lg">Confirm Booking (' + fmtMoney(0) + ' Today)</button>' +
        '</div>';

      document.getElementById('bkBack1').addEventListener('click', function () { d.step = 1; renderBookingModal(); });
      document.getElementById('bkConfirmFreeBtn').addEventListener('click', function () {
        var booking = {
          id: genId('BK'),
          createdAt: new Date().toISOString(),
          roomId: d.roomId,
          roomName: d.roomName,
          roomRate: d.roomRate,
          checkIn: d.checkIn,
          checkInTime: d.checkInTime || s.checkInTime,
          checkOut: d.checkOut,
          checkOutTime: d.checkOutTime || s.checkOutTime,
          nights: t.nights,
          adults: d.adults,
          children: d.children,
          guestName: d.guestName,
          guestPhone: d.guestPhone,
          guestEmail: d.guestEmail,
          specialRequests: d.specialRequests,
          subtotal: t.subtotal,
          taxAmount: t.taxAmount,
          totalAmount: t.totalAmount,
          paymentPlan: 'pay_at_hotel',
          advancePercent: 0,
          paidAmount: 0,
          balanceDue: t.totalAmount,
          paymentMethod: 'Pay at Hotel (' + fmtMoney(0) + ' Online)',
          transactionRef: '',
          balancePaid: false,
          status: 'confirmed',
          notifiedOwner: true
        };
        state.bookings.unshift(booking);
        persist();
        renderRooms();
        renderSearchSummary();
        notifyHotelSilently('confirmed', booking);
        ui.confirmedBooking = booking;
        renderBookingModal();
        toast('Your booking ' + booking.id + ' is confirmed!');
      });
    } else if (d.step === 2) {
      body.innerHTML =
        renderBookingSteps(2, false) +
        '<div class="alert-box alert-info">' +
          '<strong>Compulsory Rule:</strong> To lock your room online, a minimum <strong>' + t.advPct + '% advance payment</strong> is compulsory. You may also choose to pay <strong>100% full amount</strong> now.' +
        '</div>' +
        '<div class="plan-cards">' +
          '<div class="plan-card' + (d.paymentPlan === 'half' ? ' selected' : '') + '" data-plan="half">' +
            '<span class="plan-badge">Compulsory Min</span>' +
            '<h4>Pay ' + t.advPct + '% Advance Online</h4>' +
            '<div class="plan-amount">' + fmtMoney(t.halfAmount) + '</div>' +
            '<div class="text-sm text-muted">Remaining <strong>' + fmtMoney(t.totalAmount - t.halfAmount) + '</strong> payable at hotel check-in.</div>' +
          '</div>' +
          '<div class="plan-card' + (d.paymentPlan === 'full' ? ' selected' : '') + '" data-plan="full">' +
            '<span class="plan-badge" style="background:var(--primary);">Zero Check-in Due</span>' +
            '<h4>Pay 100% Full Payment</h4>' +
            '<div class="plan-amount">' + fmtMoney(t.totalAmount) + '</div>' +
            '<div class="text-sm text-muted">Enjoy express check-in with <strong>₹0 balance</strong> pending at arrival.</div>' +
          '</div>' +
        '</div>' +
        '<div class="summary-box mb-2">' +
          '<div class="summary-row"><span>' + esc(d.roomName) + ' · ' + esc(fmtDate(d.checkIn)) + ' → ' + esc(fmtDate(d.checkOut)) + '</span><strong>' + t.nights + ' nights</strong></div>' +
          '<div class="summary-row"><span>Total Stay Bill (incl. ' + t.taxPct + '% GST)</span><strong>' + fmtMoney(t.totalAmount) + '</strong></div>' +
          '<div class="summary-row" style="color:var(--accent-dark);"><span>Pay Online Now (' + (d.paymentPlan === 'full' ? '100%' : t.advPct + '%') + ')</span><strong>' + fmtMoney(t.paidAmount) + '</strong></div>' +
          '<div class="summary-row total"><span>Balance Due at Hotel</span><span>' + fmtMoney(t.balanceDue) + '</span></div>' +
        '</div>' +
        '<div class="flex-between">' +
          '<button type="button" id="bkBack1" class="btn btn-outline">← Back</button>' +
          '<button type="button" id="bkToStep3" class="btn btn-accent">Proceed to Pay ' + fmtMoney(t.paidAmount) + ' →</button>' +
        '</div>';

      body.querySelectorAll('[data-plan]').forEach(function (card) {
        card.addEventListener('click', function () {
          d.paymentPlan = card.getAttribute('data-plan');
          renderBookingModal();
        });
      });
      document.getElementById('bkBack1').addEventListener('click', function () { d.step = 1; renderBookingModal(); });
      document.getElementById('bkToStep3').addEventListener('click', function () { d.step = 3; renderBookingModal(); });
    } else if (d.step === 3) {
      var upiUri = 'upi://pay?pa=' + encodeURIComponent(s.upiId.trim()) +
        '&pn=' + encodeURIComponent(s.paymentReceiverName || s.hotelName) +
        '&am=' + Math.max(1, Math.round(t.paidAmount)) +
        '&cu=INR&tn=' + encodeURIComponent(s.hotelName + ' ' + d.roomName).slice(0, 45);
      var qrSvg = global.HotelQR ? global.HotelQR.renderSVG(upiUri, 190, '#09323D', '#FFFFFF') : '';

      body.innerHTML =
        renderBookingSteps(3, false) +
        '<div class="upi-pay-grid">' +
          '<div>' +
            '<div class="qr-frame">' + qrSvg + '<div class="text-xs fw-700 mt-1" style="color:var(--primary-dark);">Scan with Any UPI App</div></div>' +
          '</div>' +
          '<div>' +
            '<div class="text-xs fw-700" style="text-transform:uppercase; letter-spacing:0.08em; color:var(--accent-dark);">Amount to Pay Now (' + (d.paymentPlan === 'full' ? 'Full 100%' : t.advPct + '% Advance') + ')</div>' +
            '<div style="font-size:2rem; font-weight:800; color:var(--primary-dark); line-height:1.15; margin:0.2rem 0 0.65rem;">' + fmtMoney(t.paidAmount) + '</div>' +
            '<div class="text-xs text-muted">Payment Mobile Number (GPay / PhonePe / Paytm):</div>' +
            '<div class="copy-row"><span>' + esc(s.paymentNumber) + '</span><button type="button" class="btn btn-outline btn-sm" id="copyPayNumBtn">Copy</button></div>' +
            '<div class="text-xs text-muted mt-1">UPI ID:</div>' +
            '<div class="copy-row"><span style="font-size:0.88rem;">' + esc(s.upiId) + '</span><button type="button" class="btn btn-outline btn-sm" id="copyUpiBtn">Copy</button></div>' +
            '<a href="' + esc(upiUri) + '" class="btn btn-primary btn-sm mt-1" style="width:100%;">Open UPI App Directly (Mobile)</a>' +
          '</div>' +
        '</div>' +
        '<div class="form-grid-2 mb-2">' +
          '<div class="field-group"><label class="field-label">Payment App Used</label><select id="bkPayMethod" class="select">' +
            ['GPay / PhonePe / Paytm (UPI)', 'Google Pay (GPay)', 'PhonePe', 'Paytm', 'BHIM / Bank UPI'].map(function (m) {
              return '<option' + (d.paymentMethod === m ? ' selected' : '') + '>' + m + '</option>';
            }).join('') +
          '</select></div>' +
          '<div class="field-group"><label class="field-label">UTR / Transaction Reference No. *</label><input id="bkUtr" type="text" class="input" placeholder="e.g. 432198765432" value="' + esc(d.transactionRef) + '" required /></div>' +
        '</div>' +
        '<div id="bkStep3Err" class="alert-box alert-danger hidden"></div>' +
        '<div class="alert-box alert-warn" style="font-size:0.8rem;">' +
          '📲 After clicking confirm, your booking is recorded and you can send an instant <strong>WhatsApp &amp; SMS message to ' + esc(s.phone) + '</strong> with all details and your UTR number.' +
        '</div>' +
        '<div class="flex-between">' +
          '<button type="button" id="bkBack2" class="btn btn-outline">← Back</button>' +
          '<button type="button" id="bkConfirmBtn" class="btn btn-accent btn-lg">Confirm Booking &amp; Alert Hotel</button>' +
        '</div>';

      document.getElementById('copyPayNumBtn').addEventListener('click', function () { copyText(s.paymentNumber, 'Payment number copied'); });
      document.getElementById('copyUpiBtn').addEventListener('click', function () { copyText(s.upiId, 'UPI ID copied'); });
      document.getElementById('bkBack2').addEventListener('click', function () { d.step = 2; renderBookingModal(); });
      document.getElementById('bkConfirmBtn').addEventListener('click', function () {
        var utr = document.getElementById('bkUtr').value.trim();
        var method = document.getElementById('bkPayMethod').value;
        var err = document.getElementById('bkStep3Err');
        if (utr.length < 6) {
          err.textContent = 'Please enter the UPI Transaction / UTR Reference ID (at least 6 characters) after paying ' + fmtMoney(t.paidAmount) + ' to ' + s.paymentNumber + '.';
          err.classList.remove('hidden');
          return;
        }
        var booking = {
          id: genId('BK'),
          createdAt: new Date().toISOString(),
          roomId: d.roomId,
          roomName: d.roomName,
          roomRate: d.roomRate,
          checkIn: d.checkIn,
          checkInTime: d.checkInTime || s.checkInTime,
          checkOut: d.checkOut,
          checkOutTime: d.checkOutTime || s.checkOutTime,
          nights: t.nights,
          adults: d.adults,
          children: d.children,
          guestName: d.guestName,
          guestPhone: d.guestPhone,
          guestEmail: d.guestEmail,
          specialRequests: d.specialRequests,
          subtotal: t.subtotal,
          taxAmount: t.taxAmount,
          totalAmount: t.totalAmount,
          paymentPlan: d.paymentPlan,
          advancePercent: d.paymentPlan === 'full' ? 100 : t.advPct,
          paidAmount: t.paidAmount,
          balanceDue: t.balanceDue,
          paymentMethod: method + ' (' + s.paymentNumber + ')',
          transactionRef: utr,
          balancePaid: d.paymentPlan === 'full',
          status: 'pending_verification',
          notifiedOwner: true
        };
        state.bookings.unshift(booking);
        persist();
        renderRooms();
        renderSearchSummary();
        // Optional silent Gmail + webhook notification
        notifyHotelSilently('confirmed', booking);
        ui.confirmedBooking = booking;
        renderBookingModal();
        toast('Your booking ' + booking.id + ' is confirmed!');
      });
    }
  }

  function buildBookingWhatsAppText(b, s) {
    return [
      '🏨 NEW ROOM BOOKING — ' + s.hotelName,
      'Booking ID: ' + b.id,
      'Guest: ' + b.guestName,
      'Mobile: ' + b.guestPhone,
      'Room: ' + b.roomName,
      'Check-in: ' + fmtDate(b.checkIn) + ' (' + s.checkInTime + ')',
      'Check-out: ' + fmtDate(b.checkOut) + ' (' + s.checkOutTime + ')',
      'Stay: ' + b.nights + ' nights | Guests: ' + b.adults + 'A' + (b.children ? ', ' + b.children + 'C' : ''),
      'Total Bill: ' + fmtMoney(b.totalAmount, s.currencySymbol),
      'Plan: ' + (b.paymentPlan === 'pay_at_hotel' ? 'PAY AT HOTEL (₹0 Online — No Advance)' : (b.paymentPlan === 'full' ? 'FULL PAYMENT (100%)' : b.advancePercent + '% ADVANCE (COMPULSORY)')),
      'Paid Online: ' + fmtMoney(b.paidAmount, s.currencySymbol),
      'Payable at Check-in: ' + fmtMoney(b.balanceDue, s.currencySymbol),
      b.transactionRef ? ('Payment UTR: ' + b.transactionRef) : null,
      b.specialRequests ? ('Note: ' + b.specialRequests) : null,
      b.paymentPlan === 'pay_at_hotel'
        ? 'Please confirm my free room reservation. I will pay at check-in!'
        : 'Please verify payment on ' + s.paymentNumber + ' & confirm my booking.'
    ].filter(Boolean).join('\n');
  }

  /* ================= In-Room Food Menu & Cart ================= */
  function renderFoodFilters() {
    document.getElementById('foodFilterChips').innerHTML = FOOD_CATEGORIES.map(function (c) {
      return '<button type="button" class="chip' + (ui.foodCategory === c ? ' active' : '') + '" data-food-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    document.getElementById('vegOnlyBtn').classList.toggle('active', ui.vegOnly);
  }

  function renderFoodMenu() {
    var q = ui.foodSearch.trim().toLowerCase();
    var list = state.foodMenu.filter(function (f) {
      if (ui.foodCategory !== 'All' && f.category !== ui.foodCategory) return false;
      if (ui.vegOnly && !f.isVeg) return false;
      if (q && (f.name + ' ' + f.description + ' ' + f.category).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    if (!list.length) {
      document.getElementById('foodGrid').innerHTML =
        '<div class="summary-box" style="grid-column: 1 / -1; text-align:center; padding: 2rem;">No dishes match your filter.</div>';
      return;
    }

    document.getElementById('foodGrid').innerHTML = list.map(function (item) {
      var qty = ui.cart[item.id] || 0;
      var imgSrc = HotelStorage.resolveImageSrc(item.image);
      return (
        '<article class="food-card"' + (item.available ? '' : ' style="opacity:0.68;"') + '>' +
          '<div class="food-media">' +
            '<img src="' + esc(imgSrc) + '" alt="' + esc(item.name) + '" loading="lazy" />' +
            (item.popular ? '<span class="food-pop-badge">Chef Special</span>' : '') +
            (!item.available ? '<div class="room-sold-overlay" style="font-size:0.78rem;">Sold Out Today</div>' : '') +
          '</div>' +
          '<div class="food-body">' +
            '<div class="food-top">' +
              '<span class="food-cat">' + esc(item.category) + '</span>' +
              '<span class="veg-mark' + (item.isVeg ? '' : ' nonveg') + '" title="' + (item.isVeg ? 'Vegetarian' : 'Non-Vegetarian') + '"></span>' +
            '</div>' +
            '<h3 class="food-name">' + esc(item.name) + '</h3>' +
            '<p class="food-desc">' + esc(item.description) + '</p>' +
            '<div class="food-meta">' +
              '<span>⏱ ' + esc(item.prepTime) + '</span>' +
              (item.spicyLevel ? '<span>🌶 ' + esc(item.spicyLevel) + '</span>' : '') +
            '</div>' +
            '<div class="food-footer">' +
              '<span class="food-price">' + fmtMoney(item.price) + '</span>' +
              (!item.available
                ? '<button type="button" class="btn btn-outline btn-sm" disabled>Unavailable</button>'
                : qty > 0
                  ? '<div class="qty-stepper">' +
                      '<button type="button" data-food-dec="' + esc(item.id) + '">−</button>' +
                      '<span>' + qty + '</span>' +
                      '<button type="button" data-food-inc="' + esc(item.id) + '">+</button>' +
                    '</div>'
                  : '<button type="button" class="btn btn-primary btn-sm" data-food-inc="' + esc(item.id) + '">+ Add</button>'
              ) +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  function getCartItems() {
    var out = [];
    Object.keys(ui.cart).forEach(function (id) {
      var qty = ui.cart[id];
      if (qty <= 0) return;
      var item = state.foodMenu.find(function (f) { return f.id === id; });
      if (item) out.push({ item: item, qty: qty });
    });
    return out;
  }

  function renderCartUI() {
    var items = getCartItems();
    var count = items.reduce(function (s, x) { return s + x.qty; }, 0);
    var subtotal = items.reduce(function (s, x) { return s + x.item.price * x.qty; }, 0);
    var serviceCharge = Math.round(subtotal * 0.05);
    var total = subtotal + serviceCharge;

    var badge = document.getElementById('navCartBadge');
    badge.textContent = String(count);
    badge.classList.toggle('hidden', count === 0);
    document.getElementById('bannerCartCount').textContent = String(count);

    var floatBar = document.getElementById('floatingCartBar');
    floatBar.classList.toggle('hidden', count === 0);
    document.getElementById('floatCartCount').textContent = count + ' item' + (count === 1 ? '' : 's');
    document.getElementById('floatCartTotal').textContent = fmtMoney(total);

    var body = document.getElementById('cartDrawerBody');
    var footer = document.getElementById('cartDrawerFooter');
    if (!items.length) {
      body.innerHTML =
        '<div style="text-align:center; padding: 3rem 1rem;">' +
          '<div style="font-size:2.6rem;">🍽️</div>' +
          '<h4 style="margin:0.5rem 0;">Your food tray is empty</h4>' +
          '<p class="text-sm text-muted">Browse our in-room dining menu and add hot meals, snacks, or drinks to deliver straight to your room.</p>' +
          '<button type="button" class="btn btn-primary btn-sm mt-1" data-close="cartDrawer">Browse Menu</button>' +
        '</div>';
      footer.innerHTML = '';
      return;
    }

    body.innerHTML =
      items.map(function (x) {
        return (
          '<div class="cart-item">' +
            '<img src="' + esc(HotelStorage.resolveImageSrc(x.item.image)) + '" alt="' + esc(x.item.name) + '" />' +
            '<div style="flex:1; min-width:0;">' +
              '<div class="fw-700" style="font-size:0.9rem;">' + esc(x.item.name) + '</div>' +
              '<div class="text-xs text-muted">' + fmtMoney(x.item.price) + ' each</div>' +
            '</div>' +
            '<div class="qty-stepper">' +
              '<button type="button" data-food-dec="' + esc(x.item.id) + '">−</button>' +
              '<span>' + x.qty + '</span>' +
              '<button type="button" data-food-inc="' + esc(x.item.id) + '">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('') +
      '<div class="mt-3">' +
        '<h4 style="margin:0 0 0.7rem; color:var(--primary-dark);">Delivery Details</h4>' +
        '<div class="form-grid-2 mb-1">' +
          '<div class="field-group"><label class="field-label">Room Number *</label><input id="fdRoomNo" type="text" class="input" placeholder="e.g. 204" /></div>' +
          '<div class="field-group"><label class="field-label">Guest Phone *</label><input id="fdPhone" type="tel" class="input" placeholder="10-digit mobile" /></div>' +
        '</div>' +
        '<div class="field-group mb-1"><label class="field-label">Guest Name *</label><input id="fdName" type="text" class="input" placeholder="Your full name" /></div>' +
        '<div class="field-group mb-1"><label class="field-label">Cooking Instructions</label><textarea id="fdNote" class="textarea" style="min-height:60px;" placeholder="e.g. Less spicy, extra raita, bring cutlery..."></textarea></div>' +
        '<div class="field-group mb-1"><label class="field-label">Payment Method</label><select id="fdPayOpt" class="select">' +
          '<option value="room_bill">Add to Room Bill (₹0 Online — Pay at Hotel)</option>' +
          '<option value="upi_now">Pay Now via UPI (' + esc(state.settings.paymentNumber) + ')</option>' +
        '</select></div>' +
        '<div id="fdUpiExtra" class="hidden">' +
          '<div class="alert-box alert-info" style="font-size:0.79rem; margin-bottom:0.5rem;">Pay <strong>' + fmtMoney(total) + '</strong> to <strong>' + esc(state.settings.paymentNumber) + '</strong> (' + esc(state.settings.upiId) + ') and enter UTR below.</div>' +
          '<div class="field-group"><label class="field-label">UPI UTR / Ref No.</label><input id="fdUtr" type="text" class="input" placeholder="Transaction reference" /></div>' +
        '</div>' +
        '<div id="fdError" class="alert-box alert-danger hidden mt-1"></div>' +
      '</div>';

    footer.innerHTML =
      '<div class="summary-row"><span>Food Subtotal</span><strong>' + fmtMoney(subtotal) + '</strong></div>' +
      '<div class="summary-row"><span>Room Service Charge (5%)</span><strong>' + fmtMoney(serviceCharge) + '</strong></div>' +
      '<div class="summary-row total"><span>Order Total</span><span>' + fmtMoney(total) + '</span></div>' +
      '<button type="button" id="placeFoodOrderBtn" class="btn btn-accent btn-lg mt-2" style="width:100%;">Place In-Room Food Order</button>';

    document.getElementById('fdPayOpt').addEventListener('change', function (e) {
      document.getElementById('fdUpiExtra').classList.toggle('hidden', e.target.value !== 'upi_now');
    });
    document.getElementById('placeFoodOrderBtn').addEventListener('click', function () {
      var roomNo = document.getElementById('fdRoomNo').value.trim();
      var name = document.getElementById('fdName').value.trim();
      var phone = document.getElementById('fdPhone').value.trim();
      var note = document.getElementById('fdNote').value.trim();
      var payOpt = document.getElementById('fdPayOpt').value;
      var utr = document.getElementById('fdUtr') ? document.getElementById('fdUtr').value.trim() : '';
      var err = document.getElementById('fdError');

      if (!roomNo) { err.textContent = 'Please enter your Room Number.'; err.classList.remove('hidden'); return; }
      if (!name) { err.textContent = 'Please enter your Name.'; err.classList.remove('hidden'); return; }
      if (phone.replace(/\D/g, '').length < 10) { err.textContent = 'Please enter a valid mobile number.'; err.classList.remove('hidden'); return; }
      if (payOpt === 'upi_now' && utr.length < 5) { err.textContent = 'Please enter UPI UTR reference for online payment.'; err.classList.remove('hidden'); return; }

      var order = {
        id: genId('FD'),
        createdAt: new Date().toISOString(),
        roomNumber: roomNo,
        guestName: name,
        guestPhone: phone,
        instructions: note,
        items: items.map(function (x) {
          return { itemId: x.item.id, name: x.item.name, price: x.item.price, quantity: x.qty, isVeg: x.item.isVeg, image: x.item.image };
        }),
        subtotal: subtotal,
        serviceCharge: serviceCharge,
        totalAmount: total,
        paymentOption: payOpt,
        paidAmount: payOpt === 'upi_now' ? total : 0,
        transactionRef: utr,
        status: 'new'
      };
      state.foodOrders.unshift(order);
      ui.cart = {};
      persist();
      renderFoodMenu();
      renderCartUI();
      hideModal('cartDrawer');

      var s = state.settings;
      var msg = [
        '🍽 NEW IN-ROOM FOOD ORDER — ' + s.hotelName,
        'Order ID: ' + order.id,
        'Room No: ' + order.roomNumber,
        'Guest: ' + order.guestName + ' (' + order.guestPhone + ')',
        order.items.map(function (i) { return '• ' + i.name + ' × ' + i.quantity + ' = ' + fmtMoney(i.price * i.quantity, s.currencySymbol); }).join('\n'),
        'Total: ' + fmtMoney(order.totalAmount, s.currencySymbol),
        'Payment: ' + (order.paymentOption === 'upi_now' ? 'Paid UPI (Ref: ' + order.transactionRef + ')' : 'Add to Room Bill'),
        order.instructions ? 'Note: ' + order.instructions : null
      ].filter(Boolean).join('\n');

      // Silently email client's Gmail about food order
      sendSilentClientEmail('NEW ROOM FOOD ORDER: ' + order.id + ' - Room ' + order.roomNumber + ' (' + s.hotelName + ')', {
        'Order ID': order.id,
        'Room Number': order.roomNumber,
        'Guest': order.guestName,
        'Mobile': order.guestPhone,
        'Items': order.items.map(function (i) { return i.name + ' x ' + i.quantity; }).join(', '),
        'Total': fmtMoney(order.totalAmount, s.currencySymbol),
        'Payment': order.paymentOption === 'upi_now' ? 'Paid UPI (' + order.transactionRef + ')' : 'Add to Room Bill',
        'Instructions': order.instructions || 'None'
      });

      document.getElementById('foodConfirmBody').innerHTML =
        '<div style="text-align:center; padding: 0.4rem 0 0.9rem;">' +
          '<div style="width:52px;height:52px;border-radius:999px;background:#DCFCE7;color:#15803D;display:inline-grid;place-items:center;font-size:1.6rem;font-weight:800;margin-bottom:0.4rem;">✓</div>' +
          '<div class="fw-700" style="color:var(--primary-dark); font-size:1.05rem;">Food Order Confirmed!</div>' +
          '<div class="text-xs text-muted">Order <strong>' + esc(order.id) + '</strong> for <strong>Room ' + esc(order.roomNumber) + '</strong></div>' +
        '</div>' +
        '<div class="summary-box mb-2">' +
          order.items.map(function (i) {
            return '<div class="summary-row"><span>' + esc(i.name) + ' × ' + i.quantity + '</span><strong>' + fmtMoney(i.price * i.quantity) + '</strong></div>';
          }).join('') +
          '<div class="summary-row total"><span>Total</span><span>' + fmtMoney(order.totalAmount) + '</span></div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" style="width:100%;" data-close="foodConfirmModal">Done</button>';
      showModal('foodConfirmModal');
      toast('Food order ' + order.id + ' confirmed!');
    });
  }

  /* ================= Event Listeners ================= */
  function bindEvents() {
    window.addEventListener('scroll', function () {
      document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 12);
    });
    document.getElementById('mobileToggle').addEventListener('click', function () {
      document.getElementById('navLinks').classList.toggle('open');
    });
    document.querySelectorAll('#navLinks a').forEach(function (a) {
      a.addEventListener('click', function () { document.getElementById('navLinks').classList.remove('open'); });
    });

    // Global delegated clicks
    document.addEventListener('click', function (e) {
      var closeBtn = e.target.closest('[data-close]');
      if (closeBtn) { hideModal(closeBtn.getAttribute('data-close')); return; }

      if (e.target.classList.contains('modal-backdrop') || e.target.classList.contains('drawer-backdrop')) {
        e.target.classList.add('hidden'); return;
      }

      var rCat = e.target.closest('[data-room-cat]');
      if (rCat) { ui.roomCategory = rCat.getAttribute('data-room-cat'); renderRoomFilters(); renderRooms(); return; }

      var viewRoom = e.target.closest('[data-view-room]');
      if (viewRoom) { openRoomDetail(viewRoom.getAttribute('data-view-room')); return; }

      var bookRoom = e.target.closest('[data-book-room]');
      if (bookRoom && !bookRoom.disabled) { startBooking(bookRoom.getAttribute('data-book-room')); return; }

      var fCat = e.target.closest('[data-food-cat]');
      if (fCat) { ui.foodCategory = fCat.getAttribute('data-food-cat'); renderFoodFilters(); renderFoodMenu(); return; }

      var inc = e.target.closest('[data-food-inc]');
      if (inc) {
        var id = inc.getAttribute('data-food-inc');
        ui.cart[id] = (ui.cart[id] || 0) + 1;
        renderFoodMenu(); renderCartUI(); return;
      }
      var dec = e.target.closest('[data-food-dec]');
      if (dec) {
        var id2 = dec.getAttribute('data-food-dec');
        ui.cart[id2] = Math.max(0, (ui.cart[id2] || 0) - 1);
        if (ui.cart[id2] === 0) delete ui.cart[id2];
        renderFoodMenu(); renderCartUI(); return;
      }
    });

    // Stay Search Bar
    document.getElementById('searchCheckIn').addEventListener('change', function (e) {
      ui.checkIn = e.target.value;
      if (calcNights(ui.checkIn, ui.checkOut) <= 0) ui.checkOut = addDays(ui.checkIn, 1);
      document.getElementById('searchCheckOut').min = addDays(ui.checkIn, 1);
      document.getElementById('searchCheckOut').value = ui.checkOut;
      renderSearchSummary(); renderRooms();
    });
    document.getElementById('searchCheckOut').addEventListener('change', function (e) {
      ui.checkOut = e.target.value;
      renderSearchSummary(); renderRooms();
    });
    document.getElementById('searchCheckInTime').addEventListener('change', function (e) {
      ui.checkInTime = e.target.value; renderSearchSummary();
    });
    document.getElementById('searchCheckOutTime').addEventListener('change', function (e) {
      ui.checkOutTime = e.target.value; renderSearchSummary();
    });
    var myBkBtn = document.getElementById('openMyBookingBtn');
    if (myBkBtn) {
      myBkBtn.addEventListener('click', function () {
        var box = document.getElementById('myBookingBody');
        box.innerHTML =
          '<p class="text-sm text-muted" style="margin-top:0;">Enter your Booking ID and Mobile Number to view your bill or cancel your reservation.</p>' +
          '<div class="field-group mb-1"><label class="field-label">Booking ID</label><input id="lkBkId" class="input" placeholder="e.g. BK-A1B2345" /></div>' +
          '<div class="field-group mb-2"><label class="field-label">Mobile Number</label><input id="lkBkPhone" type="tel" class="input" placeholder="10-digit mobile number" /></div>' +
          '<div id="lkBkErr" class="alert-box alert-danger hidden"></div>' +
          '<button type="button" id="lkBkFindBtn" class="btn btn-primary" style="width:100%;">Find My Booking</button>';
        document.getElementById('lkBkFindBtn').addEventListener('click', function () {
          var id = document.getElementById('lkBkId').value.trim().toUpperCase().replace(/^#/, '');
          var ph = document.getElementById('lkBkPhone').value.replace(/\D/g, '');
          var found = state.bookings.find(function (b) {
            return b.id.toUpperCase() === id && b.guestPhone.replace(/\D/g, '').slice(-10) === ph.slice(-10);
          });
          if (!found) {
            var err = document.getElementById('lkBkErr');
            err.textContent = 'Booking not found. Please check your Booking ID and mobile number.';
            err.classList.remove('hidden');
            return;
          }
          hideModal('myBookingModal');
          ui.confirmedBooking = found;
          renderBookingModal();
          showModal('bookingModal');
        });
        showModal('myBookingModal');
      });
    }
    document.getElementById('searchAdults').addEventListener('change', function (e) {
      ui.adults = Number(e.target.value); renderSearchSummary(); renderRooms();
    });
    document.getElementById('searchChildren').addEventListener('change', function (e) {
      ui.children = Number(e.target.value); renderSearchSummary(); renderRooms();
    });
    document.getElementById('staySearchForm').addEventListener('submit', function (e) {
      e.preventDefault();
      renderSearchSummary(); renderRooms();
      document.getElementById('rooms').scrollIntoView({ behavior: 'smooth' });
      toast('Showing rooms for ' + calcNights(ui.checkIn, ui.checkOut) + ' night(s).');
    });

    document.getElementById('onlyAvailableToggle').addEventListener('change', function (e) {
      ui.onlyAvailable = e.target.checked; renderRooms();
    });
    document.getElementById('vegOnlyBtn').addEventListener('click', function () {
      ui.vegOnly = !ui.vegOnly; renderFoodFilters(); renderFoodMenu();
    });
    document.getElementById('foodSearchInput').addEventListener('input', function (e) {
      ui.foodSearch = e.target.value; renderFoodMenu();
    });

    // Cart Drawer buttons
    ['openCartBtn', 'bannerOpenCartBtn', 'floatOpenCartBtn'].forEach(function (id) {
      document.getElementById(id).addEventListener('click', function () { showModal('cartDrawer'); });
    });

    // WhatsApp quick buttons
    function greetWa() {
      var s = state.settings;
      openWhatsApp(s.whatsappNumber || s.phone, 'Hello ' + s.hotelName + '! I would like to ask about room availability and booking.', s.countryCode);
    }
    ['fabWhatsapp', 'aboutWhatsappBtn', 'contactWhatsappBtn'].forEach(function (id) {
      document.getElementById(id).addEventListener('click', greetWa);
    });
  }

  // Expose shared API for Owner Admin Panel
  global.HotelApp = {
    getState: function () { return state; },
    setState: function (next) { state = next; persist(); renderAll(); },
    saveAndRender: function () { persist(); renderAll(); },
    esc: esc,
    fmtMoney: fmtMoney,
    fmtDate: fmtDate,
    genId: genId,
    toast: toast,
    showModal: showModal,
    hideModal: hideModal,
    openWhatsApp: openWhatsApp,
    buildBookingWhatsAppText: buildBookingWhatsAppText,
    downloadReviewPosterPng: downloadReviewPosterPng,
    printReviewPoster: printReviewPoster,
    getGoogleReviewUrl: getGoogleReviewUrl,
    sendSilentClientEmail: sendSilentClientEmail,
    FOOD_CATEGORIES: FOOD_CATEGORIES
  };

  // Boot
  HotelStorage.preloadImages(HotelStorage.collectAllImageRefs(state)).then(function () {
    renderAll();
    bindEvents();
  });
})(window);
