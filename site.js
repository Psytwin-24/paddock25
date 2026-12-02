/* paddock25 working site
   Vanilla JavaScript. No dependencies, no analytics, no third party calls. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Mobile navigation ---------------- */

  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") === "true";
      if (open) {
        closeNav();
      } else {
        nav.classList.add("is-open");
        navToggle.setAttribute("aria-expanded", "true");
      }
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        closeNav();
        navToggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1120) closeNav();
    });
  }

  /* ---------------- Footer year ---------------- */

  document.querySelectorAll("[data-current-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------------- Number helpers ---------------- */

  var eur = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0
  });

  function money(value) {
    return eur.format(Math.round(value));
  }

  function signedMoney(value) {
    if (value < 0) return money(Math.abs(value)) + " loss";
    return money(value) + " gain";
  }

  function pct(value, digits) {
    var d = typeof digits === "number" ? digits : 1;
    return value.toFixed(d) + "%";
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function num(el, fallback) {
    if (!el) return fallback;
    var v = parseFloat(el.value);
    return isFinite(v) ? v : fallback;
  }

  /* ---------------- Signup form ---------------- */

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  var STORAGE_KEY = "paddock25.preview.submissions";

  function readStore() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function writeStore(records) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      return true;
    } catch (err) {
      return false;
    }
  }

  function makeReference() {
    var stamp = Date.now().toString(36).toUpperCase().slice(-5);
    var rand = Math.random().toString(36).toUpperCase().slice(2, 5);
    return "PX-" + stamp + rand;
  }

  function setFieldError(field, message) {
    var errorEl = document.getElementById("err-" + field.id);
    var wrap = field.closest(".field");
    if (message) {
      field.setAttribute("aria-invalid", "true");
      if (wrap) wrap.classList.add("has-error");
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.add("is-visible");
      }
    } else {
      field.removeAttribute("aria-invalid");
      if (wrap) wrap.classList.remove("has-error");
      if (errorEl) {
        errorEl.textContent = "";
        errorEl.classList.remove("is-visible");
      }
    }
  }

  document.querySelectorAll("form.signup-form").forEach(function (form) {
    var status = form.querySelector(".form-status");
    var submitBtn = form.querySelector('button[type="submit"]');

    function showStatus(kind, title, body) {
      if (!status) return;
      status.className = "form-status is-visible " + (kind === "error" ? "is-error" : "is-success");
      status.innerHTML = "";
      var strong = document.createElement("strong");
      strong.textContent = title;
      status.appendChild(strong);
      var span = document.createElement("span");
      span.textContent = body;
      status.appendChild(span);
      if (kind === "error") {
        status.setAttribute("role", "alert");
      } else {
        status.removeAttribute("role");
      }
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameField = form.elements.name;
      var emailField = form.elements.email;
      var interestField = form.elements.interest;
      var problems = [];

      var name = nameField ? nameField.value.trim() : "";
      if (name.length < 2) {
        setFieldError(nameField, "Please enter your name, at least two characters.");
        problems.push("Name is missing or too short.");
      } else if (name.length > 80) {
        setFieldError(nameField, "Please keep your name under 80 characters.");
        problems.push("Name is too long.");
      } else {
        setFieldError(nameField, "");
      }

      var email = emailField ? emailField.value.trim() : "";
      if (!email) {
        setFieldError(emailField, "Please enter an email address.");
        problems.push("Email is missing.");
      } else if (!EMAIL_RE.test(email)) {
        setFieldError(emailField, "That email address does not look complete. Check for a missing @ or domain.");
        problems.push("Email address is not valid.");
      } else {
        setFieldError(emailField, "");
      }

      var interest = interestField ? interestField.value : "";
      if (!interest) {
        setFieldError(interestField, "Please choose an interest category.");
        problems.push("Interest category is not selected.");
      } else {
        setFieldError(interestField, "");
      }

      if (problems.length) {
        showStatus(
          "error",
          "The form was not submitted. " + problems.length + (problems.length === 1 ? " field needs attention." : " fields need attention."),
          problems.join(" ")
        );
        var firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var record = {
        reference: makeReference(),
        receivedAt: new Date().toISOString(),
        name: name,
        email: email,
        interest: interest,
        intent: form.dataset.intent || "Project updates",
        page: window.location.pathname.split("/").pop() || "index.html",
        previewOnly: true
      };

      var records = readStore();
      records.push(record);
      var stored = writeStore(records);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Saving entry";
      }

      function finish(systemNote) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = form.dataset.submitLabel || "Submit entry";
        }
        form.reset();
        showStatus(
          "success",
          "Entry saved. Reference " + record.reference + ".",
          systemNote +
            " This is a working demonstration. No offer, application, account or advice has been created, and nothing was sent to a live service."
        );
        if (status) {
          status.setAttribute("tabindex", "-1");
          status.focus({ preventScroll: true });
        }
      }

      var localNote = stored
        ? "Kept in this browser only, in local storage on this device."
        : "Local storage is blocked in this browser, so this entry was not persisted.";

      if (window.location.protocol === "file:") {
        finish(localNote);
        return;
      }

      fetch("api/preview-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record)
      })
        .then(function (response) {
          if (!response.ok) throw new Error("Preview server not available");
          return response.json();
        })
        .then(function () {
          finish(
            "Also appended to the local file through the optional development server. It stayed on this machine."
          );
        })
        .catch(function () {
          finish(localNote);
        });
    });

    form.addEventListener("input", function (event) {
      var field = event.target;
      if (!field || !field.name) return;
      if (field.getAttribute("aria-invalid") === "true") {
        var value = (field.value || "").trim();
        if (field.name === "name" && value.length >= 2) setFieldError(field, "");
        if (field.name === "email" && EMAIL_RE.test(value)) setFieldError(field, "");
        if (field.name === "interest" && value) setFieldError(field, "");
      }
    });
  });

  /* ---------------- Tabs (Research Method) ---------------- */

  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));

    function select(tab, setFocus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.setAttribute("tabindex", selected ? "0" : "-1");
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (setFocus) tab.focus();
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        select(tab, false);
      });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          select(next, true);
        }
      });
    });
  });

  /* ---------------- Car model ---------------- */

  function initCarModel() {
    var panel = document.getElementById("car-model");
    if (!panel) return;

    var price = document.getElementById("car-price");
    var years = document.getElementById("car-years");
    var carry = document.getElementById("car-carry");

    var outPrice = document.getElementById("out-car-price");
    var outYears = document.getElementById("out-car-years");
    var outCarry = document.getElementById("out-car-carry");

    var mAcq = document.getElementById("car-acq");
    var mHold = document.getElementById("car-hold");
    var mBreak = document.getElementById("car-break");

    var feePurchase = document.getElementById("fee-purchase");
    var feePremium = document.getElementById("fee-premium");
    var feeShip = document.getElementById("fee-ship");
    var feeInspect = document.getElementById("fee-inspect");
    var feeAcqTotal = document.getElementById("fee-acq-total");
    var feeCarryTotal = document.getElementById("fee-carry-total");
    var feeSale = document.getElementById("fee-sale");

    /* European left-hand-drive Ferrari 328 GTS, 1985 to 1989. Buyers pay the
       full acquisition ceiling, then inspection, transport and transfer.
       There is no operating income, so every scenario is measured against the
       whole capital deployed. */
    var SCENARIOS = {
      down: { growth: -0.05 },
      base: { growth: 0 },
      up: { growth: 0.08 }
    };
    var SALE_COST = 0.07;

    function render() {
      var p = num(price, 90000);
      var y = Math.max(1, Math.round(num(years, 5)));
      var c = num(carry, 5000);

      var inspect = 5000;
      var baselineService = 7000;
      var carCapital = p + inspect + baselineService;
      var holding = c * y;
      var totalInvested = carCapital + holding;
      var breakEven = totalInvested / (1 - SALE_COST);
      var growthNeeded = (Math.pow(breakEven / p, 1 / y) - 1) * 100;

      if (outPrice) outPrice.textContent = money(p);
      if (outYears) outYears.textContent = y + (y === 1 ? " year" : " years");
      if (outCarry) outCarry.textContent = money(c) + " per year";

      if (mAcq) mAcq.textContent = money(carCapital);
      if (mHold) mHold.textContent = money(holding);
      if (mBreak) mBreak.textContent = money(breakEven);

      if (feePurchase) feePurchase.textContent = money(p);
      if (feePremium) feePremium.textContent = money(inspect);
      if (feeShip) feeShip.textContent = money(baselineService);
      if (feeInspect) feeInspect.textContent = money(carCapital);
      if (feeAcqTotal) feeAcqTotal.textContent = money(totalInvested);
      if (feeCarryTotal) feeCarryTotal.textContent = money(holding) + " over " + y + " years";
      if (feeSale) feeSale.textContent = "7% of sale price, " + money(p * SALE_COST) + " on a flat exit";

      var rateEl = document.getElementById("car-growth-needed");
      if (rateEl) rateEl.textContent = pct(growthNeeded) + " a year";

      Object.keys(SCENARIOS).forEach(function (key) {
        var scn = SCENARIOS[key];
        var exitValue = p * Math.pow(1 + scn.growth, y);
        var saleCost = exitValue * SALE_COST;
        var net = exitValue - saleCost - totalInvested;
        var returnPct = (net / totalInvested) * 100;

        var exitEl = document.getElementById("car-" + key + "-exit");
        var netEl = document.getElementById("car-" + key + "-net");
        var pctEl = document.getElementById("car-" + key + "-pct");
        var barEl = document.getElementById("car-" + key + "-bar");
        var valEl = document.getElementById("car-" + key + "-val");

        if (exitEl) exitEl.textContent = money(exitValue) + " exit";
        if (netEl) {
          netEl.textContent = signedMoney(net);
          netEl.className = "scn-net " + (net >= 0 ? "is-pos" : "is-neg");
        }
        if (pctEl) {
          pctEl.textContent = "Return on capital " + pct(returnPct) + " after " + y + " years.";
        }
        if (valEl) valEl.textContent = signedMoney(net);
        if (barEl) {
          var width = clamp((Math.abs(net) / Math.max(totalInvested, 1)) * 100, 2, 100);
          barEl.style.width = width + "%";
          barEl.className = "bar-fill " + (net >= 0 ? "bar-fill--pos" : "bar-fill--neg");
        }
      });
    }

    [price, years, carry].forEach(function (el) {
      if (!el) return;
      el.addEventListener("input", render);
      el.addEventListener("change", render);
    });

    render();
  }

  /* ---------------- Property model ---------------- */

  function initPropertyModel() {
    var panel = document.getElementById("property-model");
    if (!panel) return;

    var price = document.getElementById("prop-price");
    var rent = document.getElementById("prop-rent");
    var vacancy = document.getElementById("prop-vacancy");
    var service = document.getElementById("prop-service");
    var mgmt = document.getElementById("prop-mgmt");
    var years = document.getElementById("prop-years");

    var outPrice = document.getElementById("out-prop-price");
    var outRent = document.getElementById("out-prop-rent");
    var outVacancy = document.getElementById("out-prop-vacancy");
    var outService = document.getElementById("out-prop-service");
    var outMgmt = document.getElementById("out-prop-mgmt");
    var outYears = document.getElementById("out-prop-years");

    var mCollected = document.getElementById("prop-collected");
    var mNoi = document.getElementById("prop-noi");
    var mDist = document.getElementById("prop-dist");
    var mGrossYield = document.getElementById("prop-gross-yield");
    var mNetYield = document.getElementById("prop-net-yield");
    var mBreak = document.getElementById("prop-break");

    var bdRent = document.getElementById("bd-rent");
    var bdVacancy = document.getElementById("bd-vacancy");
    var bdVoidCost = document.getElementById("bd-void-cost");
    var bdService = document.getElementById("bd-service");
    var bdMgmt = document.getElementById("bd-mgmt");
    var bdMaint = document.getElementById("bd-maint");
    var bdInsure = document.getElementById("bd-insure");
    var bdNoi = document.getElementById("bd-noi");
    var bdClosing = document.getElementById("bd-closing");
    var bdCad = document.getElementById("bd-cad");

    /* Penango vineyard estate, Monferrato. Six advertised guest apartments,
       wedding buyouts on the same inventory, and a five-year hold. Capital at
       closing includes readiness works, event works, contingency and an
       opening reserve. All figures are illustrative. */
    var SCENARIOS = {
      down: { exit: 620000 },
      base: { exit: 820000 },
      up: { exit: 1050000 }
    };
    var SALE_COST = 0.05;
    var VENUE_CAPITAL = 360000;
    var DEBT = 280000;
    var FOUNDER = 20000;
    var RATE = 0.0575;
    var TERM = 15;
    var SEASONAL = 0.9345554437;

    function render() {
      var p = num(price, 590000);
      var adr = num(rent, 130);
      var occ = num(vacancy, 40) / 100;
      var fixed = num(service, 76500);
      var weddingsBase = Math.round(num(mgmt, 12));
      var y = Math.max(1, Math.round(num(years, 5)));

      var capital = p + VENUE_CAPITAL;
      var equity = capital - DEBT;
      var outsideEquity = capital - DEBT - FOUNDER;
      var monthlyRate = RATE / 12;
      var monthlyPayment = DEBT * monthlyRate / (1 - Math.pow(1 + monthlyRate, -(TERM * 12)));
      var debtService = monthlyPayment * 12;

      var balance = DEBT;
      var cash = 70000;
      var rows = [];

      for (var t = 1; t <= y; t++) {
        var weddings = t === 1 ? Math.round(weddingsBase * 0.5) : (t === 2 ? Math.round(weddingsBase * 0.75) : weddingsBase);
        var ramp = t === 1 ? 0.75 : (t === 2 ? 0.9 : 1);
        var sellable = 6 * 365 - 2 * weddings;
        var nights = sellable * occ * ramp * SEASONAL;
        var adrYear = adr * Math.pow(1.02, t - 1);
        var lodging = nights * adrYear;
        var weddingRevenue = weddings * 6000 * Math.pow(1.02, t - 1);
        var channelFees = lodging * 0.12;
        var servicing = 21 * Math.pow(1.025, t - 1) * nights;
        var weddingCost = 1750 * Math.pow(1.025, t - 1) * weddings;
        var fixedYear = fixed * Math.pow(1.025, t - 1);
        var ebitda = lodging + weddingRevenue - channelFees - servicing - weddingCost - fixedYear;
        var capex = 10000 * Math.pow(1.025, t - 1);
        var beforeDebt = ebitda - capex;
        for (var m = 0; m < 12; m++) {
          var interest = balance * monthlyRate;
          balance -= (monthlyPayment - interest);
        }
        var afterDebt = beforeDebt - debtService;
        cash += afterDebt;

        rows.push({
          weddings: weddings,
          lodging: lodging,
          weddingRevenue: weddingRevenue,
          revenue: lodging + weddingRevenue,
          channelFees: channelFees,
          servicing: servicing,
          weddingCost: weddingCost,
          fixed: fixedYear,
          ebitda: ebitda,
          capex: capex,
          afterDebt: afterDebt
        });
      }

      var stable = rows[Math.min(2, rows.length - 1)];
      var baseNetSale = SCENARIOS.base.exit * Math.pow(1.02, y - 5) * (1 - SALE_COST);
      var baseExitCash = baseNetSale - balance + cash;
      var gain = baseExitCash - equity;
      var irr = (Math.pow(baseExitCash / equity, 1 / y) - 1) * 100;
      var multiple = baseExitCash / equity;

      if (outPrice) outPrice.textContent = money(p);
      if (outRent) outRent.textContent = money(adr) + " per night";
      if (outVacancy) outVacancy.textContent = pct(occ * 100, 0);
      if (outService) outService.textContent = money(fixed) + " per year";
      if (outMgmt) outMgmt.textContent = weddingsBase + " per year";
      if (outYears) outYears.textContent = y + (y === 1 ? " year" : " years");

      if (mCollected) mCollected.textContent = money(capital);
      if (mNoi) mNoi.textContent = money(outsideEquity);
      if (mDist) mDist.textContent = money(stable.revenue);
      if (mGrossYield) mGrossYield.textContent = money(stable.ebitda);
      if (mNetYield) mNetYield.textContent = pct(irr, 2);
      if (mBreak) mBreak.textContent = multiple.toFixed(2) + "x";

      if (bdRent) bdRent.textContent = money(stable.lodging);
      if (bdVacancy) bdVacancy.textContent = money(stable.weddingRevenue);
      if (bdVoidCost) bdVoidCost.textContent = "Less " + money(stable.channelFees);
      if (bdService) bdService.textContent = "Less " + money(stable.servicing);
      if (bdMgmt) bdMgmt.textContent = "Less " + money(stable.weddingCost);
      if (bdMaint) bdMaint.textContent = "Less " + money(stable.fixed);
      if (bdInsure) bdInsure.textContent = "Less " + money(stable.capex);
      if (bdNoi) bdNoi.textContent = money(stable.ebitda);
      if (bdClosing) bdClosing.textContent = "Less " + money(debtService);
      if (bdCad) bdCad.textContent = money(stable.afterDebt);

      Object.keys(SCENARIOS).forEach(function (key) {
        var scn = SCENARIOS[key];
        var grossExit = scn.exit * Math.pow(1.02, y - 5);
        var netSale = grossExit * (1 - SALE_COST);
        var exitCash = netSale - balance + cash;
        var scenarioGain = exitCash - equity;
        var returnPct = (scenarioGain / equity) * 100;

        var exitEl = document.getElementById("prop-" + key + "-exit");
        var netEl = document.getElementById("prop-" + key + "-net");
        var pctEl = document.getElementById("prop-" + key + "-pct");
        var barEl = document.getElementById("prop-" + key + "-bar");
        var valEl = document.getElementById("prop-" + key + "-val");

        if (exitEl) exitEl.textContent = money(grossExit) + " gross exit";
        if (netEl) {
          netEl.textContent = signedMoney(scenarioGain);
          netEl.className = "scn-net " + (scenarioGain >= 0 ? "is-pos" : "is-neg");
        }
        if (pctEl) {
          pctEl.textContent = "Return on equity " + pct(returnPct) + " over " + y + " years.";
        }
        if (valEl) valEl.textContent = signedMoney(scenarioGain);
        if (barEl) {
          var width = clamp((Math.abs(scenarioGain) / Math.max(equity, 1)) * 100, 2, 100);
          barEl.style.width = width + "%";
          barEl.className = "bar-fill " + (scenarioGain >= 0 ? "bar-fill--pos" : "bar-fill--neg");
        }
      });
    }

    [price, rent, vacancy, service, mgmt, years].forEach(function (el) {
      if (!el) return;
      el.addEventListener("input", render);
      el.addEventListener("change", render);
    });

    render();
  }

  if (!reduceMotion) {
    /* Reserved for future motion work. Nothing animates on load. */
  }

  initCarModel();
  initPropertyModel();
})();