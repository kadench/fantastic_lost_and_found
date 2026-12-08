const reportIntent = document.querySelector("#report-intent");
const reportType = new URLSearchParams(window.location.search).get("type");

if (reportIntent && (reportType === "lost" || reportType === "found")) {
  reportIntent.textContent = `You are starting a ${reportType} item report. Add your email so someone can contact you about it.`;
}

const submitForm = document.querySelector("#submit-item-form");
const submitStatus = document.querySelector("#submit-status");
const fields = [
  {
    element: document.querySelector("#item-description"),
    errorTarget: "item-description-error",
    validate(value) {
      return value.length >= 2 ? "" : "Enter the item name (at least 2 characters).";
    }
  },
  {
    element: document.querySelector("#item-location"),
    errorTarget: "item-location-error",
    validate(value) {
      return value.length >= 2 ? "" : "Enter where the item was lost (at least 2 characters).";
    }
  },
  {
    element: document.querySelector("#item-date"),
    errorTarget: "item-date-error",
    validate(value) {
      if (!value) return "Choose the date the item was lost.";

      const today = new Date();
      const selectedDate = new Date(`${value}T00:00:00`);
      const todayAtMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      return selectedDate <= todayAtMidnight ? "" : "Choose today or an earlier date.";
    }
  },
  {
    element: document.querySelector("#contact-information"),
    errorTarget: "contact-information-error",
    validate(value) {
      if (!value) return "Enter an email address or phone number.";

      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const isPhone = value.replace(/\D/g, "").length >= 7;

      return isEmail || isPhone ? "" : "Enter a valid email address or phone number.";
    }
  }
].filter(({ element }) => element);

function setFieldError(field, message) {
  const error = document.querySelector(`#${field.errorTarget}`);
  field.element.setAttribute("aria-invalid", String(Boolean(message)));

  if (error) {
    error.textContent = message;
    error.hidden = !message;
  }
}

function setSubmitStatus(message, state = "") {
  submitStatus.textContent = message;
  submitStatus.className = `submit-status${state ? ` submit-status--${state}` : ""}`;
}

submitForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const errors = fields.map((field) => {
    const message = field.validate(field.element.value.trim());
    setFieldError(field, message);
    return { field, message };
  });
  const firstInvalidField = errors.find(({ message }) => message);

  if (firstInvalidField) {
    setSubmitStatus("There are errors in the report. Review the fields marked in red.", "error");
    firstInvalidField.field.element.focus();
    return;
  }

  setSubmitStatus("Submitting...");
  const data = new FormData(submitForm);
  const myDate = data.get("entry.1681815111");
  if (myDate) {
    data.delete("entry.1681815111");
    const dateObj = new Date(myDate);
    data.set("entry.1681815111_year", dateObj.getFullYear());
    data.set("entry.1681815111_month", dateObj.getMonth() + 1);
    data.set("entry.1681815111_day", dateObj.getDate());
  }

  try {
    await fetch(submitForm.action, {
      method: "POST",
      mode: "no-cors",
      body: data,
    });
  } catch (error) {
    setSubmitStatus("The report could not be submitted. Check your connection and try again.", "error");
    return;
  }

  submitForm.reset();
  let secondsRemaining = 5;
  setSubmitStatus(
    `Your report has been submitted. Returning home in ${secondsRemaining} seconds.`,
    "success"
  );

  const redirectTimer = window.setInterval(() => {
    secondsRemaining -= 1;

    if (secondsRemaining === 0) {
      window.clearInterval(redirectTimer);
      window.location.href = "./";
      return;
    }

    setSubmitStatus(
      `Your report has been submitted. Returning home in ${secondsRemaining} seconds.`,
      "success"
    );
  }, 1000);
});

submitForm?.addEventListener("reset", () => {
  fields.forEach((field) => setFieldError(field, ""));
  setSubmitStatus("");
});
