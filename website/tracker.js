/* Paper Kite tracker. Usage: <script src="tracker.js" data-endpoint="URL" data-debug="true"></script> */
(function () {
  var tag = document.currentScript;
  var endpoint = tag.dataset.endpoint;
  var debug = tag.dataset.debug === "true";
  var IDLE = 30 * 60 * 1000;

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, function (c) {
      return (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16);
    });
  }
  function get(k, fallback) { try { return JSON.parse(localStorage.getItem(k)) || fallback; } catch (e) { return fallback; } }
  function set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var visitor = get("pk_visitor", null) || uuid();
  set("pk_visitor", visitor);

  function sessionId() {
    var s = get("pk_session", null), now = Date.now();
    if (!s || now - s.last > IDLE) s = { id: uuid() };
    s.last = now;
    set("pk_session", s);
    return s.id;
  }

  function log(msg) {
    if (!debug) return;
    var box = document.getElementById("debug");
    if (!box) { box = document.createElement("div"); box.id = "debug"; document.body.appendChild(box); }
    box.textContent = msg + "\n" + box.textContent;
  }

  /* Unsent events wait in a queue and are retried. A retry keeps the same event_id. */
  function deliver(event) {
    fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(event), keepalive: true })
      .then(function (r) {
        /* 400 and 422 mean the event is invalid, so retrying cannot help */
        if (r.ok || r.status === 400 || r.status === 422) remove(event.event_id);
        log((r.ok ? "SENT " : "HTTP " + r.status + " ") + event.event_type);
      })
      .catch(function () { log("QUEUED (API not reachable) " + event.event_type); });
  }
  function remove(id) { set("pk_queue", get("pk_queue", []).filter(function (e) { return e.event_id !== id; })); }

  window.track = function (type, properties) {
    var q = new URLSearchParams(location.search);
    var event = {
      event_id: uuid(),
      event_type: type,
      client_ts: new Date().toISOString(),
      visitor_id: visitor,
      session_id: sessionId(),
      path: location.pathname,
      referrer: document.referrer,
      utm_source: q.get("utm_source"),
      utm_medium: q.get("utm_medium"),
      utm_campaign: q.get("utm_campaign"),
      screen_width: window.innerWidth,
      properties: properties || {}
    };
    set("pk_queue", get("pk_queue", []).concat(event).slice(-100));
    log(JSON.stringify(event));
    deliver(event);
  };

  get("pk_queue", []).forEach(deliver);
  track("page_view");

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-track]");
    if (el) track(el.dataset.track, el.dataset.trackProduct ? { product: el.dataset.trackProduct } : {});
  });

  var started = Date.now(), visibleMs = 0, visible = !document.hidden;
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && visible) { visibleMs += Date.now() - started; track("page_hidden", { visible_ms: visibleMs }); }
    if (!document.hidden) started = Date.now();
    visible = !document.hidden;
  });
})();
