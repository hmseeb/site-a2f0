/* Cedar Bend Garden Care — inquiry form handling.
   The form posts to LeadrVision. Without JavaScript the plain POST still works
   (with the page's strict-origin-when-cross-origin referrer policy). When
   JavaScript runs we send the same request with fetch() and add a _page field. */
(function () {
  "use strict";

  var form = document.querySelector("form.inquiry");
  if (!form) return;

  var statusEl = form.querySelector(".form-status");
  var submit = form.querySelector('button[type="submit"]');
  var submitLabel = submit ? submit.textContent : "";
  var CONTACT = "call (503) 555-0148 or email hello@cedarbend.example";

  function setStatus(state, message) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.setAttribute("data-state", state);
  }

  function lock() {
    if (!submit) return;
    submit.disabled = true;
    submit.textContent = "Sending\u2026";
  }

  function unlock() {
    if (!submit) return;
    submit.disabled = false;
    submit.textContent = submitLabel;
  }

  form.addEventListener("submit", function (event) {
    if (typeof window.fetch !== "function" || typeof window.FormData !== "function") {
      return; /* let the browser post the form normally */
    }

    event.preventDefault();
    lock();

    var data = new FormData(form);
    data.set("_page", window.location.href);

    fetch(form.action, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" },
      credentials: "omit"
    })
      .then(function (response) {
        return response.text().then(function (text) {
          var payload = null;
          try {
            payload = JSON.parse(text);
          } catch (err) {
            payload = null;
          }
          return payload;
        });
      })
      .then(function (payload) {
        if (payload && payload.ok === true) {
          setStatus("success", "Thanks, your message was sent. This is a demonstration site, so nothing more will happen.");
          form.reset();
          unlock();
          return;
        }
        if (payload && typeof payload === "object") {
          setStatus(
            "error",
            "Your message did not send. Please try again, or " + CONTACT + "."
          );
          unlock();
          return;
        }
        setStatus(
          "unknown",
          "We could not confirm your message was sent \u2014 it may have been saved. To be sure, " + CONTACT + "."
        );
        unlock();
      })
      .catch(function () {
        setStatus(
          "unknown",
          "We could not confirm your message was sent \u2014 it may have been saved. To be sure, " + CONTACT + "."
        );
        unlock();
      });
  });
})();
