export function validateStudentPayload(body) {
  const errors = [];
  const fullName = String(body.fullName || "").trim();
  const rollNumber = String(body.rollNumber || "").trim().toUpperCase();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const department = String(body.department || "").trim();
  const year = Number(body.year);
  const cgpa = Number(body.cgpa);

  if (fullName.length < 3) {
    errors.push("fullName must be at least 3 characters.");
  }
  if (!/^[A-Z0-9-]{3,20}$/.test(rollNumber)) {
    errors.push("rollNumber must be 3–20 alphanumeric characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("email must be a valid email address.");
  }
  if (!/^[0-9]{10}$/.test(phone)) {
    errors.push("phone must be a 10-digit number.");
  }
  if (!department) {
    errors.push("department is required.");
  }
  if (!Number.isInteger(year) || year < 1 || year > 4) {
    errors.push("year must be an integer between 1 and 4.");
  }
  if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
    errors.push("cgpa must be between 0 and 10.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      fullName,
      rollNumber,
      email,
      phone,
      department,
      year,
      cgpa: Number(cgpa.toFixed(2)),
    },
  };
}
