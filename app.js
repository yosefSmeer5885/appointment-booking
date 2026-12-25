(() => {
  const state = {
    currentStep: 1,
    selectedCourse: null,
    selectedLecturer: null,
    selectedDay: null,
    selectedSlot: null
  };

  const dom = {
    stepperButtons: Array.from(document.querySelectorAll(".step-item")),
    panels: {
      1: document.getElementById("step-1"),
      2: document.getElementById("step-2"),
      3: document.getElementById("step-3"),
      4: document.getElementById("step-4")
    },
    globalAlert: document.getElementById("globalAlert"),
    coursesGrid: document.getElementById("coursesGrid"),
    lecturersGrid: document.getElementById("lecturersGrid"),
    daysGrid: document.getElementById("daysGrid"),
    selectedCourseInfo: document.getElementById("selectedCourseInfo"),
    selectedLecturerInfo: document.getElementById("selectedLecturerInfo"),
    selectedSlotContext: document.getElementById("selectedSlotContext"),
    slotDurationLabel: document.getElementById("slotDurationLabel"),
    slotsBoard: document.getElementById("slotsBoard"),
    emptySlotState: document.getElementById("emptySlotState"),
    bookingForm: document.getElementById("bookingForm"),
    chosenSlotText: document.getElementById("chosenSlotText"),
    confirmationCard: document.getElementById("confirmationCard"),
    bookingsList: document.getElementById("bookingsList"),
    clearBookingsBtn: document.getElementById("clearBookingsBtn"),
    inputs: {
      studentName: document.getElementById("studentName"),
      studentId: document.getElementById("studentId"),
      studentEmail: document.getElementById("studentEmail"),
      projectTitle: document.getElementById("projectTitle")
    },
    errors: {
      studentName: document.getElementById("studentNameError"),
      studentId: document.getElementById("studentIdError"),
      studentEmail: document.getElementById("studentEmailError"),
      projectTitle: document.getElementById("projectTitleError")
    }
  };

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showGlobalAlert(message, type = "error") {
    dom.globalAlert.textContent = message;
    dom.globalAlert.className = `alert alert-${type}`;
    dom.globalAlert.hidden = false;
  }

  function hideGlobalAlert() {
    dom.globalAlert.hidden = true;
    dom.globalAlert.textContent = "";
  }

  function setStep(stepNumber) {
    state.currentStep = stepNumber;

    Object.entries(dom.panels).forEach(([step, panel]) => {
      const isTarget = Number(step) === stepNumber;
      panel.hidden = !isTarget;
      panel.classList.toggle("is-active", isTarget);
    });

    dom.stepperButtons.forEach((btn) => {
      const btnStep = Number(btn.dataset.step);
      btn.classList.toggle("is-active", btnStep === stepNumber);

      if (btnStep === 1) btn.disabled = false;
      else if (btnStep === 2) btn.disabled = !state.selectedCourse;
      else if (btnStep === 3) btn.disabled = !state.selectedLecturer;
      else if (btnStep === 4) btn.disabled = !state.selectedDay;
    });
  }

  function renderCourses() {
    dom.coursesGrid.innerHTML = COURSES.map((course) => {
      const lecturersNames = course.lecturerIds
        .map((id) => LECTURERS.find((l) => l.id === id)?.name)
        .filter(Boolean)
        .join("، ");

      return `
        <article class="option-card">
          <div>
            <span class="option-code">${escapeHtml(course.code)}</span>
            <h3>${escapeHtml(course.title)}</h3>
            <p class="muted-note">${escapeHtml(lecturersNames)}</p>
          </div>
          <button type="button" class="primary-btn" data-course-id="${escapeHtml(course.id)}">
            اختيار المساق
          </button>
        </article>
      `;
    }).join("");
  }

  function renderLecturers() {
    if (!state.selectedCourse) return;
    dom.selectedCourseInfo.textContent = `المساق: ${state.selectedCourse.title}`;

    const filtered = LECTURERS.filter((lec) =>
      state.selectedCourse.lecturerIds.includes(lec.id)
    );

    dom.lecturersGrid.innerHTML = filtered.map((lec) => `
      <article class="option-card">
        <div>
          <span class="option-code">${escapeHtml(lec.role)}</span>
          <h3>${escapeHtml(lec.name)}</h3>
          <p class="muted-note">عدد أيام المناقشة: ${lec.availableDays.length}</p>
        </div>
        <button type="button" class="primary-btn" data-lecturer-id="${escapeHtml(lec.id)}">
          اختيار المحاضر
        </button>
      </article>
    `).join("");
  }

  function renderDays() {
    if (!state.selectedCourse || !state.selectedLecturer) return;
    dom.selectedLecturerInfo.textContent =
      `${state.selectedCourse.title}، ${state.selectedLecturer.name}`;

    dom.daysGrid.innerHTML = state.selectedLecturer.availableDays.map((day) => {
      const availableCount = SlotEngine.countAvailableSlots(
        state.selectedLecturer.id,
        day.date
      );

      return `
        <article class="option-card">
          <div>
            <h3>${escapeHtml(day.date)}</h3>
            <p class="muted-note">${escapeHtml(day.dayLabel)}</p>
            <p class="context-line">${availableCount} فترة متاحة</p>
          </div>
          <button type="button" class="primary-btn" data-day-date="${escapeHtml(day.date)}">
            اختيار اليوم
          </button>
        </article>
      `;
    }).join("");
  }

  function resetFormState(hideConfirmation = true) {
    dom.bookingForm.reset();
    Object.keys(dom.inputs).forEach((key) => {
      dom.inputs[key].classList.remove("is-invalid");
      dom.errors[key].textContent = "";
    });
    if (hideConfirmation) {
      dom.confirmationCard.hidden = true;
      dom.confirmationCard.innerHTML = "";
    }
  }

  function renderSlots() {
    if (!state.selectedCourse || !state.selectedLecturer || !state.selectedDay) return;

    dom.selectedSlotContext.textContent =
      `${state.selectedCourse.title}، ${state.selectedLecturer.name}، ${state.selectedDay.displayDate}`;
    dom.slotDurationLabel.textContent = `${SCHEDULE_CONFIG.slotDurationMinutes} دقيقة لكل فترة`;

    const timeline = SlotEngine.generateDayTimeline(
      state.selectedLecturer.id,
      state.selectedDay.date
    );

    dom.slotsBoard.innerHTML = timeline.map((item) => {
      if (item.type === "break") {
        return `<div class="break-banner">${escapeHtml(item.label)}</div>`;
      }

      const isSelected = state.selectedSlot === item.slotKey && item.status === "available";
      const classes = ["slot-btn"];
      if (item.status === "booked") classes.push("is-booked");
      if (isSelected) classes.push("is-selected");

      const statusText = item.status === "booked" ? "محجوز" : isSelected ? "مختار" : "متاح";
      const disabledAttr = item.status === "booked" ? "disabled" : "";

      return `
        <button
          type="button"
          class="${classes.join(" ")}"
          data-slot-key="${escapeHtml(item.slotKey)}"
          ${disabledAttr}
        >
          <div>${escapeHtml(item.label)}</div>
          <small>${statusText}</small>
        </button>
      `;
    }).join("");

    if (state.selectedSlot && !StorageManager.isSlotBooked(
      state.selectedLecturer.id,
      state.selectedDay.date,
      state.selectedSlot
    )) {
      dom.emptySlotState.hidden = true;
      dom.bookingForm.hidden = false;
      dom.chosenSlotText.textContent = state.selectedSlot.replace("-", " إلى ");
    } else {
      state.selectedSlot = null;
      dom.bookingForm.hidden = true;
      dom.emptySlotState.hidden = false;
    }
  }

  function renderBookingsList() {
    const bookings = StorageManager.getBookings();
    if (bookings.length === 0) {
      dom.bookingsList.innerHTML = `<p class="muted-note">لا توجد حجوزات محفوظة حالياً.</p>`;
      return;
    }

    dom.bookingsList.innerHTML = bookings.map((b) => {
      const course = COURSES.find((c) => c.id === b.courseId);
      const lecturer = LECTURERS.find((l) => l.id === b.lecturerId);
      return `
        <div class="booking-item">
          <div>
            <strong>${escapeHtml(b.studentName)}</strong> (${escapeHtml(b.studentId)}) —
            <span>${escapeHtml(b.projectTitle)}</span>
            <div class="muted-note">
              ${escapeHtml(course ? course.title : b.courseId)} |
              ${escapeHtml(lecturer ? lecturer.name : b.lecturerId)} |
              ${escapeHtml(b.date)}
            </div>
          </div>
          <span class="option-code">${escapeHtml(b.slotKey)}</span>
        </div>
      `;
    }).join("");
  }

  function bindEvents() {
    dom.coursesGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-course-id]");
      if (!btn) return;
      hideGlobalAlert();
      state.selectedCourse = COURSES.find((c) => c.id === btn.dataset.courseId) || null;
      state.selectedLecturer = null;
      state.selectedDay = null;
      state.selectedSlot = null;
      renderLecturers();
      setStep(2);
    });

    dom.lecturersGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lecturer-id]");
      if (!btn) return;
      hideGlobalAlert();
      state.selectedLecturer = LECTURERS.find((l) => l.id === btn.dataset.lecturerId) || null;
      state.selectedDay = null;
      state.selectedSlot = null;
      renderDays();
      setStep(3);
    });

    dom.daysGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-day-date]");
      if (!btn) return;
      hideGlobalAlert();
      state.selectedDay =
        state.selectedLecturer.availableDays.find((d) => d.date === btn.dataset.dayDate) || null;
      state.selectedSlot = null;
      resetFormState(true);
      renderSlots();
      setStep(4);
    });

    dom.slotsBoard.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-slot-key]");
      if (!btn || btn.disabled) return;
      hideGlobalAlert();
      state.selectedSlot = btn.dataset.slotKey;
      dom.confirmationCard.hidden = true;
      resetFormState(true);
      renderSlots();
    });

    document.querySelectorAll("[data-back]").forEach((btn) => {
      btn.addEventListener("click", () => {
        hideGlobalAlert();
        const targetStep = Number(btn.dataset.back);
        if (targetStep === 3) renderDays();
        setStep(targetStep);
      });
    });

    dom.stepperButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;
        hideGlobalAlert();
        const step = Number(btn.dataset.step);
        if (step === 3) renderDays();
        if (step === 4) renderSlots();
        setStep(step);
      });
    });

    Object.entries(dom.inputs).forEach(([key, input]) => {
      input.addEventListener("input", () => {
        const validatorMap = {
          studentName: FormValidator.validateStudentName,
          studentId: FormValidator.validateStudentId,
          studentEmail: FormValidator.validateStudentEmail,
          projectTitle: FormValidator.validateProjectTitle
        };
        const msg = validatorMap[key](input.value);
        dom.errors[key].textContent = msg;
        input.classList.toggle("is-invalid", Boolean(msg));
      });
    });

    dom.bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      hideGlobalAlert();

      if (!state.selectedCourse || !state.selectedLecturer || !state.selectedDay || !state.selectedSlot) {
        showGlobalAlert("يرجى اختيار فترة زمنية متاحة قبل تأكيد الحجز.");
        return;
      }

      const check = FormValidator.validateAll({
        studentName: dom.inputs.studentName.value,
        studentId: dom.inputs.studentId.value,
        studentEmail: dom.inputs.studentEmail.value,
        projectTitle: dom.inputs.projectTitle.value
      });

      Object.entries(check.errors).forEach(([key, msg]) => {
        dom.errors[key].textContent = msg;
        dom.inputs[key].classList.toggle("is-invalid", Boolean(msg));
      });

      if (!check.isValid) {
        showGlobalAlert("يرجى تصحيح الحقول المظللة قبل تأكيد الحجز.");
        return;
      }

      const bookingRecord = {
        id: `bk-${Date.now()}`,
        courseId: state.selectedCourse.id,
        lecturerId: state.selectedLecturer.id,
        date: state.selectedDay.date,
        slotKey: state.selectedSlot,
        ...check.normalized,
        createdAt: new Date().toISOString()
      };

      const result = StorageManager.addBooking(bookingRecord);
      if (!result.ok) {
        showGlobalAlert("عذراً، تم حجز هذه الفترة مسبقاً لنفس المحاضر في هذا اليوم.");
        state.selectedSlot = null;
        renderSlots();
        return;
      }

      const bookedSlotLabel = state.selectedSlot;
      state.selectedSlot = null;
      resetFormState(true);
      renderSlots();
      renderBookingsList();

      dom.confirmationCard.hidden = false;
      dom.confirmationCard.innerHTML = `
        <strong>تم تأكيد الحجز بنجاح</strong>
        <p class="muted-note">
          الطالب: ${escapeHtml(bookingRecord.studentName)} (${escapeHtml(bookingRecord.studentId)})<br />
          الموعد: ${escapeHtml(state.selectedDay.date)} — ${escapeHtml(bookedSlotLabel)}
        </p>
      `;
      showGlobalAlert(`تم حفظ الحجز للفترة ${bookedSlotLabel} في localStorage.`, "success");
    });

    dom.clearBookingsBtn.addEventListener("click", () => {
      StorageManager.clearBookings();
      state.selectedSlot = null;
      renderBookingsList();
      if (state.currentStep === 3) renderDays();
      if (state.currentStep === 4) renderSlots();
      showGlobalAlert("تم مسح جميع الحجوزات المحفوظة في هذا المتصفح.", "success");
    });
  }

  function init() {
    StorageManager.initStorage();
    renderCourses();
    renderBookingsList();
    bindEvents();
    setStep(1);
  }

  document.addEventListener("DOMContentLoaded", init);
})();