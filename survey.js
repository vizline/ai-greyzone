// Survey logic shared by the English (/) and Polish (/pl/) versions. Needs config.js, items*.js, strings.js.
(function () {
  const $ = (id) => document.getElementById(id);
  const ITEMS_LANG = S.items();
  const screens = ["screen-id", "screen-survey", "screen-submit", "screen-done"];
  function show(name) {
    screens.forEach((s) => $(s).classList.toggle("hidden", s !== name));
    $("lang-link").classList.toggle("hidden", name !== "screen-id");   // switching language mid-survey would lose answers
    window.scrollTo(0, 0);
  }

  let pid = "";
  let order = [];
  const answers = {};
  let index = 0;

  function shuffle(a) {
    const arr = a.slice();
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  }

  // ---------- 1. code ----------
  $("id-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const value = $("pid").value.trim();
    const btn = $("start-btn");
    $("id-error").textContent = "";
    if (!ID_PATTERN.test(value)) { $("id-error").textContent = S.idInvalid; return; }
    if (SCRIPT_URL) {
      btn.disabled = true; btn.textContent = S.checking;
      try {
        const r = await fetch(SCRIPT_URL + "?action=check&id=" + encodeURIComponent(value) + "&t=" + Date.now());
        const j = await r.json();
        if (j.ok && j.taken) {
          $("id-error").textContent = S.idTaken;
          btn.disabled = false; btn.textContent = S.start;
          return;
        }
      } catch (err) { /* if the check fails, let the participant continue */ }
      btn.disabled = false; btn.textContent = S.start;
    }
    pid = value;
    startSurvey();
  });

  // ---------- 2. carousel ----------
  function startSurvey() {
    order = shuffle(ITEMS_LANG);
    const track = $("track");
    track.innerHTML = "";
    order.forEach((item) => {
      const slide = document.createElement("div");
      slide.className = "slide";
      const p = document.createElement("p");
      p.className = "statement";
      p.textContent = item.text;
      const opts = document.createElement("div");
      opts.className = "options";
      OPTIONS.forEach((o, k) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = S.options[k];
        b.addEventListener("click", () => choose(item.id, o.value, opts, b));
        opts.appendChild(b);
      });
      slide.append(p, opts);
      track.appendChild(slide);
    });
    $("code-label").textContent = S.code + pid;
    index = 0;
    show("screen-survey");
    render();
  }

  let advancing = false;
  function choose(itemId, value, opts, btn) {
    if (advancing) return;
    answers[itemId] = value;
    opts.querySelectorAll("button").forEach((x) => x.classList.toggle("selected", x === btn));
    advancing = true;
    setTimeout(() => { advancing = false; go(index + 1); }, 260);
  }

  function go(i) {
    if (i >= order.length) { show("screen-submit"); return; }
    if (i < 0) return;
    index = i;
    render();
  }

  function render() {
    $("track").style.transform = "translateX(" + (-index * 100) + "%)";
    $("counter").textContent = (index + 1) + " / " + order.length;
    $("bar").style.width = (Object.keys(answers).length / order.length * 100) + "%";
    $("back-btn").style.visibility = index === 0 ? "hidden" : "visible";
    $("track").querySelectorAll(".slide").forEach((s, k) => {
      s.querySelectorAll("button").forEach((b) => { b.tabIndex = k === index ? 0 : -1; });
      s.setAttribute("aria-hidden", k === index ? "false" : "true");
    });
  }

  $("back-btn").addEventListener("click", () => go(index - 1));
  $("review-btn").addEventListener("click", () => { show("screen-survey"); go(order.length - 1); });

  document.addEventListener("keydown", (e) => {
    if ($("screen-survey").classList.contains("hidden")) return;
    if (e.key === "ArrowLeft") go(index - 1);
    if (e.key === "ArrowRight" && answers[order[index].id] !== undefined) go(index + 1);
  });

  // ---------- 3. submit ----------
  $("submit-btn").addEventListener("click", async () => {
    $("submit-error").textContent = "";
    if (ITEMS_LANG.some((it) => answers[it.id] === undefined)) { $("submit-error").textContent = S.notRated; return; }
    if (!SCRIPT_URL) { $("submit-error").textContent = S.notConnected; return; }
    const btn = $("submit-btn");
    btn.disabled = true; btn.textContent = S.sending;
    const payload = { id: pid, answers: answers, order: order.map((o) => o.id), lang: LANG };
    try {
      const r = await fetch(SCRIPT_URL, { method: "POST", body: JSON.stringify(payload) }); // text/plain: no CORS preflight
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "server error");
      finish();
    } catch (err) {
      btn.disabled = false; btn.textContent = S.submit;
      $("submit-error").textContent = S.sendFail(err.message);
    }
  });

  function finish() {
    $("done-code").textContent = pid;
    $("result-link").href = "results.html?id=" + encodeURIComponent(pid);
    try { sessionStorage.setItem("greyzone_id", pid); } catch (e) {}
    show("screen-done");
  }
})();
