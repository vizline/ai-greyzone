// Results logic shared by the English (/) and Polish (/pl/) versions. Needs config.js, items*.js, strings.js.
(function () {
  const $ = (id) => document.getElementById(id);
  const TEXT = Object.fromEntries(S.items().map((it) => [it.id, it.text]));
  const LABEL = { "0": S.options[0], "0.5": S.options[1], "1": S.options[2] };
  let current = "";

  const params = new URLSearchParams(location.search);
  let scope = params.get("scope") === "all" ? "all" : "today";
  let initial = params.get("id") || "";
  if (!initial) { try { initial = sessionStorage.getItem("greyzone_id") || ""; } catch (e) {} }
  $("pid").value = initial;

  $("lookup").addEventListener("submit", (e) => { e.preventDefault(); load($("pid").value.trim()); });
  $("refresh-btn").addEventListener("click", () => load(current));
  document.querySelectorAll("#scope button").forEach((b) => b.addEventListener("click", () => {
    scope = b.dataset.scope;
    markScope();
    if (current) load(current);
  }));
  markScope();
  syncLangLink();
  if (initial) load(initial);

  function markScope() {
    document.querySelectorAll("#scope button").forEach((b) => b.classList.toggle("selected", b.dataset.scope === scope));
  }
  function syncLangLink() {
    const a = $("lang-link");
    if (!a) return;
    const base = a.getAttribute("href").split("?")[0];
    const q = new URLSearchParams();
    if (current || initial) q.set("id", current || initial);
    if (scope === "all") q.set("scope", "all");
    a.href = base + (q.toString() ? "?" + q : "");
  }

  const fmt = (x) => x.toFixed(2);
  const pct = (a, n) => n ? Math.round(a / n * 100) : 0;

  async function load(id) {
    $("err").textContent = "";
    if (!ID_PATTERN.test(id)) { $("err").textContent = S.enterCode; return; }
    if (!SCRIPT_URL) { $("err").textContent = S.notConnected; return; }
    const btn = $("show-btn"), rb = $("refresh-btn");
    btn.disabled = true; rb.disabled = true; rb.textContent = S.loading;
    try {
      const r = await fetch(SCRIPT_URL + "?action=results&scope=" + scope + "&id=" + encodeURIComponent(id) + "&t=" + Date.now());
      const d = await r.json();
      if (!d.ok) throw new Error(d.error || "server error");
      if (!d.found) {
        $("out").classList.add("hidden");
        $("err").textContent = S.notFound(id);
        return;
      }
      current = id;
      history.replaceState(null, "", "?id=" + encodeURIComponent(id) + (scope === "all" ? "&scope=all" : ""));
      syncLangLink();
      render(d);
    } catch (e) {
      $("err").textContent = S.loadFail(e.message);
    } finally {
      btn.disabled = false; rb.disabled = false; rb.textContent = S.refresh;
    }
  }

  function render(d) {
    const sc = d.scope === "all" ? "all" : "today";   // an older back end ignores scope and answers for today
    $("out").classList.remove("hidden");
    $("refresh-btn").classList.remove("hidden");
    const time = new Date().toLocaleTimeString(S.locale || [], { hour: "2-digit", minute: "2-digit" });
    let line = S.updated(time) + " · " + S.people(d.n) + " " + S.scopeWord[sc];
    if (d.nByLang) line += " (" + S.byLang(d.nByLang) + ")";
    $("updated").textContent = line;
    $("v-score").textContent = fmt(d.user.mean);

    const alone = d.n < 2;
    $("first").textContent = S.first[sc];
    $("first").classList.toggle("hidden", !alone);
    $("group").classList.toggle("hidden", alone);
    $("s-pct").classList.toggle("hidden", alone);
    $("s-mean").classList.toggle("hidden", alone);
    if (alone) return;

    $("v-pct").textContent = S.ordinal(Math.round(d.user.percentile));
    $("l-pct").textContent = S.pctLabel(d.n, sc);
    $("v-mean").textContent = fmt(d.group.mean);
    $("l-mean").textContent = S.meanLabel(fmt(d.group.sd), sc);
    $("strip-note").textContent = S.stripNote(sc);
    $("items-heading").textContent = S.itemsHeading(sc);

    drawStrip(d.means, d.user.mean);

    const box = $("items");
    box.innerHTML = "";
    d.items.forEach((it) => {
      const n = it.n1 + it.n05 + it.n0;
      const a = pct(it.n1, n), g = pct(it.n05, n), u = Math.max(0, 100 - a - g);
      const you = d.user.answers[it.id];
      const el = document.createElement("div");
      el.className = "item";
      el.innerHTML =
        '<div class="text"></div>' +
        '<div class="bar" role="img" aria-label="' + a + '% ' + S.share[0] + ', ' + g + '% ' + S.share[1] + ', ' + u + '% ' + S.share[2] + '">' +
          '<div class="acc" style="width: ' + a + '%"></div>' +
          '<div class="grey" style="width: ' + g + '%"></div>' +
          '<div class="unacc" style="width: ' + u + '%"></div>' +
        '</div>' +
        '<div class="meta"><span>' + a + '% ' + S.share[0] + ' · ' + g + '% ' + S.share[1] + ' · ' + u + '% ' + S.share[2] + '</span>' +
        '<span class="you">' + S.you + (you === undefined ? "–" : LABEL[String(you)]) + '</span></div>';
      el.querySelector(".text").textContent = TEXT[it.id] || it.id;
      box.appendChild(el);
    });
  }

  // dot strip: one dot per participant, stacked when scores coincide
  function drawStrip(means, mine) {
    const W = 680, L = 10, R = 10, base = 64, r = 4.5, step = 10;
    const x = (v) => L + v * (W - L - R);
    const stacks = {};
    const dots = means.slice().sort((a, b) => a - b).map((v) => {
      const key = Math.round(v * 60);
      const k = stacks[key] = (stacks[key] || 0) + 1;
      return { cx: x(v), cy: base - 10 - (k - 1) * step };
    });
    const top = Math.min(0, ...dots.map((d) => d.cy - r - 4));
    let s = '<svg viewBox="0 ' + top + ' ' + W + ' ' + (base + 26 - top) + '">';
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + base + '" y2="' + base + '" stroke="#000" stroke-width="1"/>';
    [0, 0.25, 0.5, 0.75, 1].forEach((t) => {
      s += '<line x1="' + x(t) + '" x2="' + x(t) + '" y1="' + base + '" y2="' + (base + 5) + '" stroke="#000"/>';
      s += '<text x="' + x(t) + '" y="' + (base + 20) + '" font-size="12" text-anchor="middle" fill="#000" font-family="Helvetica, Arial, sans-serif">' + t + '</text>';
    });
    dots.forEach((d) => { s += '<circle cx="' + d.cx + '" cy="' + d.cy + '" r="' + r + '" fill="#8c8c8c"/>'; });
    s += '<circle cx="' + x(mine) + '" cy="' + (base - 10) + '" r="8" fill="none" stroke="#000" stroke-width="2.5"/>';
    s += '</svg>';
    $("strip").innerHTML = s;
  }
})();
