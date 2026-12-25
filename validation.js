const FormValidator = (() => {
  const NAME_REGEX = /^[\u0600-\u06FFA-Za-z\s]+$/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function getIdRegex() {
    const len = SCHEDULE_CONFIG.studentIdLength || 8;
    return new RegExp(`^\\d{${len}}$`);
  }

  function validateStudentName(value) {
    const trimmed = String(value || "").trim().replace(/\s+/g, " ");
    if (!trimmed) return "الاسم الكامل مطلوب ولا يمكن أن يكون فارغاً.";
    if (trimmed.length < 3) return "الاسم الكامل يجب أن يكون 3 أحرف على الأقل.";
    if (trimmed.length > 100) return "الاسم الكامل يجب ألا يتجاوز 100 حرف.";
    if (!NAME_REGEX.test(trimmed)) {
      return "يُسمح بالحروف العربية والإنجليزية والمسافات فقط (بدون أرقام).";
    }
    return "";
  }

  function validateStudentId(value) {
    const trimmed = String(value || "").trim();
    const expectedLen = SCHEDULE_CONFIG.studentIdLength || 8;
    if (!trimmed) return "الرقم الجامعي مطلوب.";
    if (!getIdRegex().test(trimmed)) {
      return `الرقم الجامعي يجب أن يتكون من ${expectedLen} أرقام فقط دون مسافات أو حروف.`;
    }
    return "";
  }

  function validateStudentEmail(value) {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "البريد الإلكتروني مطلوب.";
    if (trimmed.length > 100) return "البريد الإلكتروني يجب ألا يتجاوز 100 حرف.";
    if (!EMAIL_REGEX.test(trimmed)) return "أدخل عنوان بريد إلكتروني صحيح البنية.";
    return "";
  }

  function validateProjectTitle(value) {
    const trimmed = String(value || "").trim().replace(/\s+/g, " ");
    if (!trimmed) return "عنوان المشروع مطلوب.";
    if (trimmed.length < 5) return "عنوان المشروع يجب أن يكون 5 أحرف على الأقل.";
    if (trimmed.length > 100) return "عنوان المشروع يجب ألا يتجاوز 100 حرف.";
    return "";
  }

  function validateAll(fields) {
    const errors = {
      studentName: validateStudentName(fields.studentName),
      studentId: validateStudentId(fields.studentId),
      studentEmail: validateStudentEmail(fields.studentEmail),
      projectTitle: validateProjectTitle(fields.projectTitle)
    };

    const isValid = Object.values(errors).every((msg) => msg === "");
    return {
      isValid,
      errors,
      normalized: {
        studentName: String(fields.studentName || "").trim().replace(/\s+/g, " "),
        studentId: String(fields.studentId || "").trim(),
        studentEmail: String(fields.studentEmail || "").trim(),
        projectTitle: String(fields.projectTitle || "").trim().replace(/\s+/g, " ")
      }
    };
  }

  return {
    validateStudentName,
    validateStudentId,
    validateStudentEmail,
    validateProjectTitle,
    validateAll
  };
})();