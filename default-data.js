/* Default hotel data & theme presets — every field is editable live in the Owner Panel */
(function (global) {
  'use strict';

  var THEME_PRESETS = [
    {
      id: 'coastal-teal',
      name: 'Coastal Teal & Saffron',
      primary: '#0F4C5C',
      primaryDark: '#09323D',
      accent: '#D97724',
      accentDark: '#B85E14',
      sand: '#FAF7F2',
      sandDeep: '#F0EAE0'
    },
    {
      id: 'royal-sapphire',
      name: 'Royal Sapphire & Amber',
      primary: '#163A5F',
      primaryDark: '#0C243D',
      accent: '#C98A2C',
      accentDark: '#9E6919',
      sand: '#F6F8FB',
      sandDeep: '#E7ECF4'
    },
    {
      id: 'heritage-terracotta',
      name: 'Heritage Terracotta & Sage',
      primary: '#7D3B2B',
      primaryDark: '#59261B',
      accent: '#2B6B63',
      accentDark: '#1E4E48',
      sand: '#FBF6F0',
      sandDeep: '#F2E6DA'
    },
    {
      id: 'emerald-resort',
      name: 'Tropical Emerald & Gold',
      primary: '#145345',
      primaryDark: '#0C362D',
      accent: '#C89228',
      accentDark: '#9E7019',
      sand: '#F5F9F6',
      sandDeep: '#E5EFE7'
    }
  ];

  function isoOffset(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  var DEFAULT_HOTEL_DATA = {
    settings: {
      hotelName: 'Hotel President Pride',
      brandSubtitle: 'Hotel & Suites',
      tagline: 'Luxury Stays, Sunlit Pools & Authentic In-Room Dining',
      starLabel: '4.9 ★ Tourist Choice Resort',
      announcementText: 'Book direct for ₹0 online — no advance payment needed! Pay at the hotel on check-in & get instant confirmation on 9552684071!',
      showAnnouncement: true,
      heroEyebrow: 'Welcome to Your Holiday Sanctuary',
      heroTitle: 'Welcome to',
      heroHighlight: 'Pride',
      heroDescription: 'Handcrafted suites, sparkling infinity pool, and chef-prepared food delivered right to your balcony. Select your dates and book free online — you do not pay a single rupee until check-in.',
      heroImage: 'images/hero-resort.jpg',
      heroCtaText: 'Explore Rooms',
      aboutEyebrow: 'Why Tourists Love Us',
      aboutTitle: 'A Boutique Retreat Designed for Unforgettable Holidays',
      aboutDescription: 'Whether you are visiting for a family vacation, romantic getaway, or business trip, Hotel President Pride offers spotless air-conditioned suites, warm personal service, curated local sightseeing tips, and 24-hour room dining — all with ₹0 online advance booking.',
      aboutImage: 'images/lobby-courtyard.jpg',
      aboutStats: [
        { value: '24/7', label: 'In-Room Dining' },
        { value: '₹0', label: 'Online Payment Needed' },
        { value: '4.9★', label: 'Guest Rating' },
        { value: '5 min', label: 'To Tourist Spots' }
      ],
      phone: '9552684071',
      countryCode: '91',
      whatsappNumber: '919552684071',
      paymentNumber: '9552684071',
      upiId: '9552684071@upi',
      paymentReceiverName: 'Hotel President Pride',
      email: 'hotelpresidentpride@gmail.com',
      notificationEmail: 'hotelpresidentpride@gmail.com',
      web3formsAccessKey: '',
      address: 'Hotel President Pride',
      cityRegion: 'Nagpur, Maharashtra, India',
      checkInTime: '12:00 PM',
      checkOutTime: '11:00 AM',
      currencySymbol: '₹',
      taxPercent: 12,
      minAdvancePercent: 0,
      roomServiceHours: '7:00 AM – 11:30 PM Daily',
      roomServiceNote: 'Freshly cooked to order & delivered hot to your room within 25–35 minutes.',
      cancellationPolicy: 'Free booking & free cancellation! You do not have to pay even ₹1 online — simply pay the full room bill directly at the hotel during check-in.',
      footerCopyright: '© 2026 Hotel President Pride. All rights reserved.',
      webhookUrl: '',
      instagramUrl: '#',
      facebookUrl: '#',
      mapsEmbedQuery: 'Hotel President Pride 21.0915329,79.067033',
      googleReviewUrl: 'https://maps.google.com/?cid=13615646807333192852',
      adminPin: '1234',
      theme: THEME_PRESETS[1]
    },
    rooms: [
      {
        id: 'room-deluxe-king',
        name: 'Deluxe King Balcony',
        category: 'Deluxe',
        tagline: 'Sunlit king bedroom with private palm-view balcony',
        description: 'Our most loved tourist room features a plush king-size bed, crisp cotton linens, warm teakwood interiors, high-speed Wi-Fi, rain shower, smart TV, and a breezy private balcony overlooking lush tropical palms.',
        pricePerNight: 4500,
        originalPrice: 5400,
        maxGuests: 3,
        sizeSqFt: 360,
        bedType: '1 King Bed',
        viewType: 'Palm & Balcony View',
        unitsAvailable: 5,
        available: true,
        featured: true,
        badge: 'Most Popular',
        amenities: ['King Bed', 'Private Balcony', 'AC', 'Free Wi-Fi', 'Smart TV', 'Rain Shower', 'Tea/Coffee Maker', 'Room Service'],
        images: ['images/room-deluxe.jpg', 'images/hero-resort.jpg']
      },
      {
        id: 'room-royal-family',
        name: 'Royal Family Suite',
        category: 'Suite',
        tagline: 'Spacious family retreat with separate cozy lounge',
        description: 'Designed for families and small groups traveling together. Enjoy a plush king bed, full lounge seating with convertible sofa bed, panoramic garden windows, mini-bar, generous wardrobe space, and priority room dining service.',
        pricePerNight: 7200,
        originalPrice: 8500,
        maxGuests: 5,
        sizeSqFt: 560,
        bedType: '1 King + Sofa Bed',
        viewType: 'Panoramic Garden View',
        unitsAvailable: 3,
        available: true,
        featured: true,
        badge: 'Best for Families',
        amenities: ['King + Lounge', 'Garden View', 'AC', 'Free Wi-Fi', 'Mini Fridge', 'Smart TV', 'Breakfast Option', 'Room Service'],
        images: ['images/room-family.jpg', 'images/room-deluxe.jpg']
      },
      {
        id: 'room-pool-villa',
        name: 'Honeymoon Pool Villa',
        category: 'Villa',
        tagline: 'Romantic canopy suite opening to a private plunge pool',
        description: 'Indulge in complete privacy inside our signature pool villa. A draped wooden canopy bed, warm brass pendant lighting, floor-to-ceiling glass doors, and your own illuminated plunge pool framed by tropical foliage create pure magic for couples.',
        pricePerNight: 11500,
        originalPrice: 13800,
        maxGuests: 2,
        sizeSqFt: 720,
        bedType: '1 Canopy King Bed',
        viewType: 'Private Plunge Pool',
        unitsAvailable: 2,
        available: true,
        featured: true,
        badge: 'Luxury Signature',
        amenities: ['Private Pool', 'Canopy Bed', 'Candlelight Setup', 'AC', 'Free Wi-Fi', 'Soaking Tub', 'Welcome Mocktails', 'Priority Dining'],
        images: ['images/room-villa.jpg', 'images/hero-resort.jpg']
      },
      {
        id: 'room-classic-comfort',
        name: 'Classic Comfort Twin',
        category: 'Classic',
        tagline: 'Smart, spotless comfort tailored for sightseeing travelers',
        description: 'An inviting, bright room ideal for friends, solo explorers, and budget-smart tourists. Comes with premium bedding, cool air conditioning, sparkling bathroom, work/charging desk, complimentary Wi-Fi, and easy access to the pool deck.',
        pricePerNight: 3200,
        originalPrice: 3900,
        maxGuests: 2,
        sizeSqFt: 280,
        bedType: '1 Queen / Twin Beds',
        viewType: 'Courtyard View',
        unitsAvailable: 4,
        available: true,
        featured: false,
        badge: 'Great Value',
        amenities: ['Queen/Twin Bed', 'AC', 'Free Wi-Fi', 'Hot Water 24h', 'Work Desk', 'Smart TV', 'Daily Housekeeping', 'Room Service'],
        images: ['images/room-classic.jpg', 'images/lobby-courtyard.jpg']
      }
    ],
    foodMenu: [
      {
        id: 'food-breakfast-platter',
        name: 'Royal Morning Breakfast Tray',
        category: 'Breakfast',
        description: 'Golden masala dosa, fluffy idli, sambar, coconut chutney, butter croissants, seasonal fruits & steaming masala chai.',
        price: 380,
        isVeg: true,
        prepTime: '15–20 min',
        spicyLevel: 'Mild',
        popular: true,
        available: true,
        image: 'images/food-breakfast.jpg'
      },
      {
        id: 'food-masala-dosa',
        name: 'Crisp Masala Dosa & Chai',
        category: 'Breakfast',
        description: 'South Indian spiced potato dosa roasted golden with ghee, served with hot sambar, chutney & ginger tea.',
        price: 220,
        isVeg: true,
        prepTime: '12–15 min',
        spicyLevel: 'Mild',
        popular: false,
        available: true,
        image: 'images/food-breakfast.jpg'
      },
      {
        id: 'food-paneer-tikka-masala',
        name: 'Paneer Tikka Masala',
        category: 'Main Course',
        description: 'Char-grilled cottage cheese cubes simmered in rich creamy tomato-cashew gravy with aromatic spices.',
        price: 390,
        isVeg: true,
        prepTime: '20–25 min',
        spicyLevel: 'Medium',
        popular: true,
        available: true,
        image: 'images/food-starters.jpg'
      },
      {
        id: 'food-butter-chicken',
        name: 'Signature Butter Chicken',
        category: 'Main Course',
        description: 'Tender tandoori chicken folded into velvety saffron-butter tomato gravy finished with fresh cream.',
        price: 460,
        isVeg: false,
        prepTime: '25–30 min',
        spicyLevel: 'Medium',
        popular: true,
        available: true,
        image: 'images/food-starters.jpg'
      },
      {
        id: 'food-chicken-biryani',
        name: 'Hyderabadi Saffron Chicken Biryani',
        category: 'Biryani & Rice',
        description: 'Slow-cooked dum basmati rice layered with marinated chicken, saffron, crispy onions & mint. Served with raita.',
        price: 440,
        isVeg: false,
        prepTime: '25–30 min',
        spicyLevel: 'Spicy',
        popular: true,
        available: true,
        image: 'images/food-biryani.jpg'
      },
      {
        id: 'food-veg-biryani',
        name: 'Subz Zafrani Dum Biryani',
        category: 'Biryani & Rice',
        description: 'Fragrant long-grain rice cooked with garden vegetables, paneer, saffron strands & whole garam masala with raita.',
        price: 340,
        isVeg: true,
        prepTime: '20–25 min',
        spicyLevel: 'Medium',
        popular: false,
        available: true,
        image: 'images/food-biryani.jpg'
      },
      {
        id: 'food-garlic-naan',
        name: 'Butter Garlic Naan (2 pcs)',
        category: 'Breads',
        description: 'Soft clay-oven tandoori flatbreads brushed with golden butter, toasted garlic & fresh coriander.',
        price: 140,
        isVeg: true,
        prepTime: '10–12 min',
        spicyLevel: 'Mild',
        popular: true,
        available: true,
        image: 'images/food-starters.jpg'
      },
      {
        id: 'food-starter-combo',
        name: 'Charcoal Paneer Tikka Starter',
        category: 'Starters',
        description: 'Smoky yogurt-marinated paneer skewers roasted with bell peppers & onions, served with mint chutney.',
        price: 320,
        isVeg: true,
        prepTime: '15–20 min',
        spicyLevel: 'Medium',
        popular: false,
        available: true,
        image: 'images/food-starters.jpg'
      },
      {
        id: 'food-gulab-jamun',
        name: 'Warm Saffron Gulab Jamun',
        category: 'Desserts',
        description: 'Melt-in-mouth golden milk dumplings soaked in cardamom-rose syrup, topped with crushed pistachios.',
        price: 190,
        isVeg: true,
        prepTime: '8–10 min',
        spicyLevel: 'Mild',
        popular: true,
        available: true,
        image: 'images/food-dessert.jpg'
      },
      {
        id: 'food-mocktail-duo',
        name: 'Tropical Mango & Mint Cooler',
        category: 'Beverages',
        description: 'Freshly blended mango sunrise mocktail paired with chilled lime-mint mojito refresher.',
        price: 210,
        isVeg: true,
        prepTime: '5–8 min',
        spicyLevel: 'Mild',
        popular: true,
        available: true,
        image: 'images/food-dessert.jpg'
      }
    ],
    amenities: [
      { id: 'am-1', icon: 'waves', title: 'Infinity Pool', description: 'Temperature-pleasant outdoor pool with loungers and pool towels.' },
      { id: 'am-2', icon: 'utensils', title: 'In-Room Dining', description: 'Order fresh breakfast, biryani, curries & drinks straight to your bed.' },
      { id: 'am-3', icon: 'wifi', title: 'Free High-Speed Wi-Fi', description: 'Seamless fiber internet across every suite, balcony & poolside deck.' },
      { id: 'am-4', icon: 'car', title: 'Airport & Tour Desk', description: 'Hassle-free pickup, drop-off & curated local sightseeing taxis.' },
      { id: 'am-5', icon: 'shield', title: 'Safe & Family Friendly', description: '24/7 front desk, CCTV security, power backup & free private parking.' },
      { id: 'am-6', icon: 'sun', title: 'Early Check-in Support', description: 'Flexible luggage storage & warm welcome drinks on arrival.' }
    ],
    reviews: [
      {
        id: 'rev-1',
        guestName: 'Aarav & Meera Kulkarni',
        origin: 'Pune, Maharashtra',
        rating: 5,
        comment: 'The Honeymoon Pool Villa exceeded every photo! Booking was completely free with ₹0 advance online and we got instant confirmation on WhatsApp. The saffron biryani in our room was heavenly.',
        stayLabel: 'Honeymoon Pool Villa · 3 Nights'
      },
      {
        id: 'rev-2',
        guestName: 'Priya Nair',
        origin: 'Bengaluru, Karnataka',
        rating: 5,
        comment: 'Spotless rooms, warm staff, and an unbeatable location near the beach and markets. Our kids loved the pool and ordering breakfast straight to the balcony every morning.',
        stayLabel: 'Royal Family Suite · 2 Nights'
      },
      {
        id: 'rev-3',
        guestName: 'Daniel & Sophie Meyer',
        origin: 'Munich, Germany',
        rating: 5,
        comment: 'Truly boutique hospitality with incredible food. The owner personally helped arrange our sunset sightseeing trip. We will definitely return on our next India holiday!',
        stayLabel: 'Deluxe King Balcony · 4 Nights'
      }
    ],
    bookings: [
      {
        id: 'BK-DEMO01',
        createdAt: new Date().toISOString(),
        roomId: 'room-deluxe-king',
        roomName: 'Deluxe King Balcony',
        roomRate: 4500,
        checkIn: isoOffset(3),
        checkOut: isoOffset(5),
        nights: 2,
        adults: 2,
        children: 0,
        guestName: 'Rohan Deshmukh (Sample)',
        guestPhone: '9820011223',
        guestEmail: 'rohan.demo@example.com',
        specialRequests: 'Upper floor balcony if available please.',
        subtotal: 9000,
        taxAmount: 1080,
        totalAmount: 10080,
        paymentPlan: 'pay_at_hotel',
        advancePercent: 0,
        paidAmount: 0,
        balanceDue: 10080,
        paymentMethod: 'Pay at Hotel (₹0 Online)',
        transactionRef: '',
        balancePaid: false,
        status: 'confirmed',
        notifiedOwner: true
      }
    ],
    foodOrders: [
      {
        id: 'FD-DEMO01',
        createdAt: new Date().toISOString(),
        roomNumber: '204',
        guestName: 'Rohan Deshmukh (Sample)',
        guestPhone: '9820011223',
        instructions: 'Less spicy biryani, extra raita.',
        items: [
          { itemId: 'food-chicken-biryani', name: 'Hyderabadi Saffron Chicken Biryani', price: 440, quantity: 1, isVeg: false, image: 'images/food-biryani.jpg' },
          { itemId: 'food-mocktail-duo', name: 'Tropical Mango & Mint Cooler', price: 210, quantity: 2, isVeg: true, image: 'images/food-dessert.jpg' }
        ],
        subtotal: 860,
        serviceCharge: 43,
        totalAmount: 903,
        paymentOption: 'room_bill',
        paidAmount: 0,
        transactionRef: '',
        status: 'preparing'
      }
    ]
  };

  global.THEME_PRESETS = THEME_PRESETS;
  global.DEFAULT_HOTEL_DATA = DEFAULT_HOTEL_DATA;
})(window);
