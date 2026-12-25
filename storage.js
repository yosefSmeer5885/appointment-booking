const StorageManager = (() => {
  function initStorage() {
    const existing = localStorage.getItem(SCHEDULE_CONFIG.storageKey);
    if (existing === null) {
      const seedData = Array.isArray(SEED_BOOKINGS) ? SEED_BOOKINGS : [];
      localStorage.setItem(SCHEDULE_CONFIG.storageKey, JSON.stringify(seedData));
    }
  }

  function getBookings() {
    initStorage();
    try {
      const raw = localStorage.getItem(SCHEDULE_CONFIG.storageKey);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error("تعذر قراءة الحجوزات من localStorage:", error);
      return [];
    }
  }

  function saveBookings(bookings) {
    localStorage.setItem(SCHEDULE_CONFIG.storageKey, JSON.stringify(bookings));
  }

  function isSlotBooked(lecturerId, date, slotKey) {
    const bookings = getBookings();
    return bookings.some(
      (item) =>
        item.lecturerId === lecturerId &&
        item.date === date &&
        item.slotKey === slotKey
    );
  }

  function addBooking(booking) {
    if (isSlotBooked(booking.lecturerId, booking.date, booking.slotKey)) {
      return { ok: false, reason: "DUPLICATE_SLOT" };
    }

    const bookings = getBookings();
    bookings.push(booking);
    saveBookings(bookings);
    return { ok: true, booking };
  }

  function clearBookings() {
    localStorage.setItem(SCHEDULE_CONFIG.storageKey, JSON.stringify([]));
  }

  return {
    initStorage,
    getBookings,
    saveBookings,
    isSlotBooked,
    addBooking,
    clearBookings
  };
})();