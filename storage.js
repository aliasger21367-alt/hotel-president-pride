/* Persistent state (localStorage) + IndexedDB image storage for owner-uploaded photos */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'saffron_palms_hotel_state_v9';
  var DB_NAME = 'saffron_palms_media_v1';
  var STORE_NAME = 'images';
  var dbPromise = null;
  var imageCache = {};

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!global.indexedDB) return reject(new Error('No IndexedDB'));
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbPromise;
  }

  function compressImage(file, maxWidth, quality) {
    maxWidth = maxWidth || 1280;
    quality = quality || 0.82;
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var scale = img.width > maxWidth ? maxWidth / img.width : 1;
          var canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          var ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = function () { resolve(String(reader.result)); };
        img.src = String(reader.result);
      };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsDataURL(file);
    });
  }

  function saveUploadedImage(file) {
    return compressImage(file, 1280, 0.82).then(function (dataUrl) {
      var key = 'img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      imageCache['idb:' + key] = dataUrl;
      return openDB()
        .then(function (db) {
          return new Promise(function (resolve, reject) {
            var tx = db.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(dataUrl, key);
            tx.oncomplete = function () { resolve('idb:' + key); };
            tx.onerror = function () { reject(tx.error); };
          });
        })
        .catch(function () {
          return dataUrl;
        });
    });
  }

  function resolveImageSrc(ref) {
    if (!ref) return 'images/room-deluxe.jpg';
    if (ref.indexOf('idb:') !== 0) return ref;
    return imageCache[ref] || 'images/room-deluxe.jpg';
  }

  function preloadImages(refs) {
    var needed = [];
    (refs || []).forEach(function (r) {
      if (r && r.indexOf('idb:') === 0 && !imageCache[r]) needed.push(r);
    });
    if (!needed.length) return Promise.resolve();
    return openDB()
      .then(function (db) {
        return Promise.all(
          needed.map(function (ref) {
            var key = ref.slice(4);
            return new Promise(function (resolve) {
              var tx = db.transaction(STORE_NAME, 'readonly');
              var req = tx.objectStore(STORE_NAME).get(key);
              req.onsuccess = function () {
                if (req.result) imageCache[ref] = req.result;
                resolve();
              };
              req.onerror = function () { resolve(); };
            });
          })
        );
      })
      .catch(function () {});
  }

  function collectAllImageRefs(state) {
    var refs = [state.settings.heroImage, state.settings.aboutImage];
    (state.rooms || []).forEach(function (r) {
      (r.images || []).forEach(function (img) { refs.push(img); });
    });
    (state.foodMenu || []).forEach(function (f) {
      refs.push(f.image);
    });
    return refs;
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState(fallback) {
    var fb = deepClone(fallback);
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fb;
      var parsed = JSON.parse(raw);
      return {
        settings: Object.assign({}, fb.settings, parsed.settings || {}, {
          theme: Object.assign({}, fb.settings.theme, (parsed.settings && parsed.settings.theme) || {})
        }),
        rooms: Array.isArray(parsed.rooms) && parsed.rooms.length ? parsed.rooms : fb.rooms,
        foodMenu: Array.isArray(parsed.foodMenu) && parsed.foodMenu.length ? parsed.foodMenu : fb.foodMenu,
        amenities: Array.isArray(parsed.amenities) && parsed.amenities.length ? parsed.amenities : fb.amenities,
        reviews: Array.isArray(parsed.reviews) && parsed.reviews.length ? parsed.reviews : fb.reviews,
        bookings: Array.isArray(parsed.bookings) ? parsed.bookings : fb.bookings,
        foodOrders: Array.isArray(parsed.foodOrders) ? parsed.foodOrders : fb.foodOrders
      };
    } catch (e) {
      return fb;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetState() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  }

  global.HotelStorage = {
    load: loadState,
    save: saveState,
    reset: resetState,
    saveUploadedImage: saveUploadedImage,
    resolveImageSrc: resolveImageSrc,
    preloadImages: preloadImages,
    collectAllImageRefs: collectAllImageRefs,
    deepClone: deepClone
  };
})(window);
