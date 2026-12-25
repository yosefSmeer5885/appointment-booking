const SlotEngine = (() => {
  function timeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function minutesToTime(totalMinutes) {
    const hours = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const minutes = String(totalMinutes % 60).padStart(2, "0");
    return `${hours}:${minutes}`;
  }

  function overlapsBreak(startMin, endMin, breakStartMin, breakEndMin) {
    return startMin < breakEndMin && endMin > breakStartMin;
  }

  function generateDayTimeline(lecturerId, date, config = SCHEDULE_CONFIG) {
    const startMin = timeToMinutes(config.workStart);
    const endMin = timeToMinutes(config.workEnd);
    const duration = config.slotDurationMinutes;
    const breakStartMin = timeToMinutes(config.breakStart);
    const breakEndMin = timeToMinutes(config.breakEnd);

    const items = [];
    let breakInserted = false;
    let cursor = startMin;

    while (cursor + duration <= endMin) {
      const next = cursor + duration;

      if (overlapsBreak(cursor, next, breakStartMin, breakEndMin)) {
        if (!breakInserted) {
          items.push({
            type: "break",
            label: `استراحة من ${config.breakStart} إلى ${config.breakEnd}`,
            start: config.breakStart,
            end: config.breakEnd
          });
          breakInserted = true;
        }
        cursor = breakEndMin;
        continue;
      }

      const startLabel = minutesToTime(cursor);
      const endLabel = minutesToTime(next);
      const slotKey = `${startLabel}-${endLabel}`;
      const booked = StorageManager.isSlotBooked(lecturerId, date, slotKey);

      items.push({
        type: "slot",
        slotKey,
        start: startLabel,
        end: endLabel,
        label: `${startLabel} - ${endLabel}`,
        status: booked ? "booked" : "available"
      });

      cursor = next;
    }

    return items;
  }

  function countAvailableSlots(lecturerId, date) {
    const timeline = generateDayTimeline(lecturerId, date);
   return timeline.filter((item) => item.type === "slot" && item.status === "available").length;
  }

  return {
    timeToMinutes,
    minutesToTime,
    generateDayTimeline,
    countAvailableSlots
  };
})();