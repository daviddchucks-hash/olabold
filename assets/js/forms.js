(function () {
  const forms = document.querySelectorAll("[data-form]");
  if (!forms.length) return;
  const { api, openWhatsApp, buildWhatsAppLink, escapeHtml } = window.Bold;
  const collections = { "custom-orders": "customOrders", appointments: "appointments", partnerships: "partnerships", contact: "enquiries" };
  const introductions = {
    "custom-orders": "Hello BOLD, I would like to request a custom garment:",
    appointments: "Hello BOLD, I would like to book an appointment:",
    partnerships: "Hello BOLD, I would like to discuss a partnership:",
    contact: "Hello BOLD, I have an enquiry:"
  };
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^\+?[\d\s()-]{7,20}$/;
  const maxFiles = 4;
  const maxFileSize = 5 * 1024 * 1024;

  function todayIso() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function labelFor(form, control) {
    const label = form.querySelector('label[for="' + control.id + '"]');
    return label ? label.textContent.replace(/\s*\(optional\)$/, "").trim() : control.name;
  }

  function validate(control) {
    if (control.matches(":disabled")) return "";
    if (control.type === "file") {
      const files = Array.from(control.files);
      if (files.length > maxFiles) return "Choose up to " + maxFiles + " images.";
      if (files.some((file) => !file.type.startsWith("image/"))) return "Only image files are allowed.";
      if (files.some((file) => file.size > maxFileSize)) return "Each image must be 5 MB or smaller.";
      return "";
    }
    const value = control.value.trim();
    if (control.required && !value) return "This field is required.";
    if (!value) return "";
    if (control.type === "email" && !emailPattern.test(value)) return "Enter a valid email address.";
    if (control.type === "tel" && !phonePattern.test(value)) return "Enter a valid phone number.";
    if (control.type === "date" && value < todayIso()) return "Choose today or a later date.";
    return "";
  }

  function showError(control, message) {
    if (!control.id) return;
    const error = document.getElementById(control.id + "-error");
    if (error) error.textContent = message;
    control.setAttribute("aria-invalid", String(Boolean(message)));
  }

  function prepare(form) {
    form.querySelectorAll(".field").forEach((field) => {
      const control = field.querySelector("input, select, textarea");
      if (!control || !control.id) return;
      const error = document.createElement("p");
      error.className = "field__error";
      error.id = control.id + "-error";
      control.setAttribute("aria-describedby", error.id);
      field.appendChild(error);
    });
    form.querySelectorAll('input[type="date"]').forEach((input) => input.setAttribute("min", todayIso()));
    form.addEventListener("focusout", (event) => {
      if (event.target.closest(".field")) showError(event.target, validate(event.target));
    });
    const toggle = form.querySelector('[name="needsAppointment"]');
    const measurements = form.querySelector("[data-measurements]");
    if (toggle && measurements) {
      toggle.addEventListener("change", () => {
        measurements.hidden = toggle.checked;
        measurements.disabled = toggle.checked;
      });
    }
  }

  function confirmationMarkup(needsAppointment) {
    return '<h2>Submission received</h2>' +
      '<p>Thank you for contacting BOLD. Your details have been submitted and our team will get back to you shortly.</p>' +
      '<p>You can also send a copy of this request directly on WhatsApp for a quicker response.</p>' +
      (needsAppointment ? '<p><a href="appointments.html">Book your measurement appointment</a></p>' : "") +
      '<div class="actions"><button class="button button--gold" type="button" data-send>Send on WhatsApp</button><a class="button button--outline" href="index.html">Back to home</a></div>';
  }

  function handle(form) {
    prepare(form);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const controls = Array.from(form.querySelectorAll(".field input, .field select, .field textarea"));
      let firstInvalid = null;
      controls.forEach((control) => {
        const message = validate(control);
        showError(control, message);
        if (message && !firstInvalid) firstInvalid = control;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      const entries = controls
        .filter((control) => !control.matches(":disabled"))
        .map((control) => ({
          name: control.name,
          label: labelFor(form, control),
          value: control.type === "file" ? Array.from(control.files).map((file) => file.name).join(", ") : control.value.trim()
        }))
        .filter((entry) => entry.value);
      const toggle = form.querySelector('[name="needsAppointment"]');
      const needsAppointment = Boolean(toggle && toggle.checked);
      if (needsAppointment) entries.push({ name: "needsAppointment", label: "Needs a measurement appointment", value: "Yes" });
      const record = Object.fromEntries(entries.map((entry) => [entry.name, entry.value]));
      if (form.dataset.form === "contact") record.type = "contact";
      await api.submitRecord(collections[form.dataset.form], record);
      const confirmation = document.createElement("div");
      confirmation.className = "form-confirmation";
      confirmation.tabIndex = -1;
      confirmation.innerHTML = confirmationMarkup(needsAppointment);
      confirmation.querySelector("[data-send]").addEventListener("click", () => {
        const lines = [introductions[form.dataset.form]].concat(entries.map((entry) => entry.label + ": " + entry.value));
        openWhatsApp(buildWhatsAppLink(lines));
      });
      form.hidden = true;
      form.insertAdjacentElement("afterend", confirmation);
      confirmation.focus();
    });
  }

  forms.forEach(handle);
})();
