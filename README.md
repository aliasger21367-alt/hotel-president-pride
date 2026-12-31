# Hotel President Pride — Hotel Website

Complete, zero-build hotel website for **Hotel President Pride (Nagpur, Maharashtra)** — ready for **GitHub Pages**, **Netlify**, **Vercel**, or any web hosting (`public_html`).

## Features
- **₹0 Online Payment (Pay at Hotel):** Tourists book free online with no advance required and pay at check-in.
- **Check-in & Check-out Timing Columns:** Tourists select dates **and** preferred check-in/check-out timings in both the search bar and booking form.
- **Clean Booking Confirmation & Cancellation:** Shows **Your Booking is Confirmed!**, compact printable reservation bill, **Cancel Booking** button, and **View / Cancel Booking** lookup in the footer.
- **Silent Owner Notifications:** Built-in **Netlify Forms** (`hotel-bookings`) + **Web3Forms** support (`api.web3forms.com`) silently sends new bookings, cancellations, and food orders to **`hotelpresidentpride@gmail.com`**.
- **In-Room Dining:** Category filters, Veg-Only toggle, search bar, and slide-over room-service food cart.
- **Pure-Black Google Maps Review QR Code:** High-contrast scannable QR card linking to `https://maps.google.com/?cid=13615646807333192852`, plus downloadable PNG poster and printable desk standee.
- **Hidden Owner Control Panel:** Completely invisible to tourists (no navbar/footer buttons). Open only via:
  - URL: add `#owner` (or `?owner=1`)
  - Keyboard: `Ctrl + Shift + O`
  - Mobile/Desktop: tap the **`H` logo** 5 times within 3 seconds
  - Default PIN: `1234` *(change inside **Website Editor → Owner Admin PIN**)*

## Publish on GitHub Pages
1. Extract this ZIP and create a new GitHub repository (e.g. `hotel-president-pride`).
2. Upload all extracted files (`index.html`, `.nojekyll`, `css/`, `js/`, `images/`, `README.md`) to the root of the repo.
3. Open **Settings → Pages → Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: **`main`** / folder **`/ (root)`** → click **Save**.
4. Your site will go live at `https://<your-username>.github.io/hotel-president-pride/`.

> **Note for GitHub Pages / cPanel email alerts:** Netlify Forms only runs on Netlify hosting. When hosting on GitHub Pages or your own domain (Hostinger/GoDaddy/cPanel), get a free access key from [web3forms.com](https://web3forms.com) using `hotelpresidentpride@gmail.com` and paste it into **Owner Panel → Website Editor → Web3Forms Access Key** (or save it in `js/default-data.js`).
