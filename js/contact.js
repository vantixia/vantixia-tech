/*
  Vantixia Technologies: contact page project form.
  Loaded only on /contact/, after /js/vendor/emailjs-5.0.3.min.js (both deferred).

  Progressive enhancement: the form wrapper ships with the hidden attribute and a fallback notice
  (email and cal.com) is visible. This script swaps them only once EmailJS is available, so
  without JavaScript, or if the vendor script fails to load, people still see how to reach us.

  Mirrors vantixia.in (cyberxield js/cyber.js): same EmailJS service, contact template and
  public key, and the same template shape { name, email, message } with every other answer
  folded into the message. The public key is meant to be public; blockHeadless drops
  headless-browser bots and limitRate allows one send per 10 seconds per browser (EmailJS keeps
  that timestamp in localStorage). The off-screen honeypot field is a second line of defence:
  bots that fill it get a fake success and nothing is sent. Submissions made within a few
  seconds of the form appearing are held back until that minimum time has passed.

  TODO(rajnish): confirm reuse of the parent EmailJS template or create a tech-specific one; consider enabling domain allow-listing for tech.vantixia.in
*/
(function () {
  "use strict";

  var EMAILJS_SERVICE = "service_l9i8ffz";
  var EMAILJS_TEMPLATE_CONTACT = "template_plsjo1t";
  var EMAILJS_PUBLIC_KEY = "Abmv_rFKaV1wgG-zJ";
  var SOURCE = "tech.vantixia.in";
  var INBOX = "info@vantixia.in";
  // Mail clients and browsers cope with long mailto links, but not without limit.
  // The cap applies to the percent-encoded body, which is what ends up in the link.
  var MAILTO_BODY_MAX = 1800;
  var MAILTO_NL = "%0D%0A";
  var HONEYPOT = "vx_hp_check";
  // A person cannot read and fill the form faster than this; instant submissions wait it out.
  var MIN_FILL_MS = 3000;

  var doc = document;
  var form = doc.querySelector("[data-contact-form]");
  var formWrap = doc.querySelector("[data-contact-form-wrap]");
  var fallback = doc.querySelector("[data-contact-fallback]");
  if (!form || !formWrap) return;

  if (!window.emailjs || typeof window.emailjs.send !== "function") {
    // Leave the fallback notice in place; the form cannot send without the SDK.
    console.error("Contact form: EmailJS SDK not available, showing email and call options instead.");
    return;
  }

  window.emailjs.init({
    publicKey: EMAILJS_PUBLIC_KEY,
    blockHeadless: true,
    limitRate: { throttle: 10000 }
  });

  var submitBtn = form.querySelector("[data-contact-submit]");
  var statusEl = form.querySelector("[data-contact-status]");
  var errorBox = form.querySelector("[data-contact-error]");
  var errorText = form.querySelector("[data-contact-error-text]");
  var mailtoLink = form.querySelector("[data-contact-mailto]");
  var successBox = doc.querySelector("[data-contact-success]");
  var againBtn = doc.querySelector("[data-contact-again]");
  var submitLabel = submitBtn ? submitBtn.textContent : "";
  var attempted = false;
  var sending = false;
  var shownAt = Date.now();

  formWrap.hidden = false;
  if (fallback) fallback.hidden = true;

  var field = function (name) {
    return form.elements.namedItem(name);
  };
  var value = function (name) {
    var el = field(name);
    if (!el) return "";
    // RadioNodeList exposes .value for the checked radio
    return typeof el.value === "string" ? el.value.trim() : "";
  };

  /* ---------- Validation ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var RULES = [
    {
      name: "name",
      label: "Name",
      check: function (v) {
        return v ? "" : "Enter your name.";
      }
    },
    {
      name: "email",
      label: "Email",
      check: function (v) {
        if (!v) return "Enter your email address.";
        return EMAIL_RE.test(v) ? "" : "Enter an email address in the format name@company.com.";
      }
    },
    {
      name: "building",
      label: "What are you building",
      check: function (v) {
        return v ? "" : "Tell us briefly what you are building.";
      }
    }
  ];

  function setError(name, message) {
    var el = field(name);
    var err = doc.getElementById(name + "-error");
    var wrap = el && el.closest(".field");
    if (!el || !err) return;
    err.textContent = message;
    if (wrap) wrap.classList.toggle("field--error", !!message);
    if (message) el.setAttribute("aria-invalid", "true");
    else el.removeAttribute("aria-invalid");
  }

  // Returns the rules that failed, in form order.
  function validate() {
    return RULES.filter(function (rule) {
      var message = rule.check(value(rule.name));
      setError(rule.name, message);
      return !!message;
    });
  }

  // After the first attempt, re-check a field as soon as the person edits it.
  RULES.forEach(function (rule) {
    var el = field(rule.name);
    if (!el) return;
    var recheck = function () {
      if (!attempted) return "";
      var message = rule.check(value(rule.name));
      setError(rule.name, message);
      return message;
    };
    el.addEventListener("input", recheck);
    // A message that appears as focus leaves the field is also announced, since the
    // field's aria-describedby is only read when focus returns to it.
    el.addEventListener("blur", function () {
      var message = recheck();
      if (message && !sending) say(rule.label + ": " + message);
    });
  });

  /* ---------- Message ---------- */
  // The EmailJS template only has {{name}}, {{email}} and {{message}}, so the scoping answers
  // are folded into the message body, as on vantixia.in.
  var SCOPE_FIELDS = [
    ["company", "Company"],
    ["project_type", "Project type"],
    ["timeline", "Start"],
    ["existing_code", "Existing code"]
  ];

  function buildMessage() {
    var lines = [];
    SCOPE_FIELDS.forEach(function (f) {
      var v = value(f[0]);
      if (v) lines.push(f[1] + ": " + v);
    });
    var parts = ["source: " + SOURCE];
    if (lines.length) parts.push("--- SCOPING ---\n" + lines.join("\n"));
    parts.push("--- WHAT THEY ARE BUILDING ---\n" + value("building"));
    var notes = value("notes");
    if (notes) parts.push("--- NOTES ---\n" + notes);
    return parts.join("\n\n");
  }

  // Replaces lone surrogate halves (which encodeURIComponent rejects) with U+FFFD.
  function wellFormed(text) {
    if (typeof text.toWellFormed === "function") return text.toWellFormed();
    return text.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, function (m, lead) {
      return lead === undefined ? "\uFFFD" : lead + "\uFFFD";
    });
  }

  // Percent-encodes text for a mailto body, with CRLF line breaks as mail clients expect.
  function encodeBody(text) {
    return encodeURIComponent(wellFormed(text).replace(/\r\n?/g, "\n")).replace(/%0A/g, MAILTO_NL);
  }

  // Keeps whole code points from the start of text until the encoded length fits in budget.
  function encodedPrefix(text, budget) {
    var chars = Array.from(wellFormed(text));
    var out = "";
    for (var i = 0; i < chars.length; i++) {
      var piece = encodeBody(chars[i]);
      if (out.length + piece.length > budget) break;
      out += piece;
    }
    return out;
  }

  function mailtoHref(message) {
    var head = encodeBody("Name: " + value("name") + "\nEmail: " + value("email") + "\n\n");
    var body = head + encodeBody(message);
    if (body.length > MAILTO_BODY_MAX) {
      var note = encodeBody("\n\n[Shortened to fit an email link. Please paste the rest of your notes here.]");
      body = head + encodedPrefix(message, Math.max(0, MAILTO_BODY_MAX - head.length - note.length)) + note;
    }
    var subject = "Project enquiry" + (value("name") ? " from " + value("name") : "");
    return "mailto:" + INBOX + "?subject=" + encodeBody(subject) + "&body=" + body;
  }

  /* ---------- States ---------- */
  function setBusy(busy) {
    sending = busy;
    if (!submitBtn) return;
    // aria-disabled rather than disabled: a disabled button drops keyboard focus to the
    // page body. The sending guard in the submit handler blocks repeat submits.
    if (busy) submitBtn.setAttribute("aria-disabled", "true");
    else submitBtn.removeAttribute("aria-disabled");
    submitBtn.textContent = busy ? "Sending" : submitLabel;
  }

  // Clears the live region and sets the text on the next turn, so the same message
  // repeated (a second failed submit, say) is still announced.
  var sayTimer = 0;
  function say(text) {
    if (!statusEl) return;
    window.clearTimeout(sayTimer);
    statusEl.textContent = "";
    if (text) {
      sayTimer = window.setTimeout(function () {
        statusEl.textContent = text;
      }, 50);
    }
  }

  function showError(err, message) {
    var status = err && typeof err.status === "number" ? err.status : 0;
    var reason;
    if (status === 429) reason = "Only one message can be sent every few seconds from this browser. Wait a moment and try again, or email the details instead.";
    else if (status === 0) reason = "Your details could not reach the email service. Check your connection and try again, or email the details instead.";
    else reason = "The email service did not accept the message. Try again in a few minutes, or email the details instead.";
    // Status code only: never log the message, name or email.
    console.error("Contact form: EmailJS send failed (status " + status + ").");
    if (errorText) errorText.textContent = reason;
    if (mailtoLink) {
      var href = "mailto:" + INBOX;
      try {
        href = mailtoHref(message);
      } catch (e) {
        console.error("Contact form: could not prefill the email link, using a plain address.");
      }
      mailtoLink.href = href;
    }
    say("");
    if (errorBox) {
      errorBox.hidden = false;
      errorBox.focus();
    }
  }

  function showSuccess() {
    form.reset();
    attempted = false;
    say("");
    if (errorBox) errorBox.hidden = true;
    formWrap.hidden = true;
    if (successBox) {
      successBox.hidden = false;
      successBox.focus();
    }
  }

  if (againBtn) {
    againBtn.addEventListener("click", function () {
      if (successBox) successBox.hidden = true;
      formWrap.hidden = false;
      var first = field("name");
      if (first) first.focus();
    });
  }

  /* ---------- Submit ---------- */
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) return;
    attempted = true;
    if (errorBox) errorBox.hidden = true;

    var bad = validate();
    if (bad.length) {
      say(
        (bad.length === 1 ? "1 field needs" : bad.length + " fields need") +
          " attention: " +
          bad.map(function (rule) { return rule.label; }).join(", ") +
          "."
      );
      field(bad[0].name).focus();
      return;
    }

    var trap = field(HONEYPOT);
    if (trap && trap.value) {
      showSuccess();
      return;
    }

    var message = buildMessage();
    setBusy(true);
    // Shown for the whole wait, including the minimum fill time below.
    say("Sending your project details. This takes a few seconds.");
    var wait = MIN_FILL_MS - (Date.now() - shownAt);
    if (wait > 0) window.setTimeout(function () { send(message); }, wait);
    else send(message);
  });

  function send(message) {
    var sent;
    try {
      sent = window.emailjs.send(EMAILJS_SERVICE, EMAILJS_TEMPLATE_CONTACT, {
        name: value("name"),
        email: value("email"),
        message: message
      });
    } catch (err) {
      setBusy(false);
      showError(err, message);
      return;
    }

    Promise.resolve(sent).then(
      function () {
        setBusy(false);
        showSuccess();
      },
      function (err) {
        setBusy(false);
        showError(err, message);
      }
    );
  }
})();
