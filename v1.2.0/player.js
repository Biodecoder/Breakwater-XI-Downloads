// Standard video controls still work with JavaScript off. Only the active
// recording can play. Switching preserves the position in the other one.
(() => {
  const views = [...document.querySelectorAll(".recording")];
  const links = [...document.querySelectorAll(".picker a")];
  function choose(id) {
    for (const [i, panel] of views.entries()) {
      const visible = panel.id === id;
      const film = panel.querySelector("video");
      if (!visible && !film.paused) film.pause();
      panel.hidden = !visible;
      document.getElementById("fixture-" + panel.id).hidden = !visible;
      if (visible) links[i].setAttribute("aria-current", "true");
      else links[i].removeAttribute("aria-current");
    }
  }
  function applyHash() {
    const id = location.hash.slice(1);
    if (!id || id === "corner" || id === "match") choose(id || "match");
  }
  for (const link of links) {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      applyHash();
    });
  }
  window.addEventListener("hashchange", applyHash);
  choose(location.hash === "#corner" ? "corner" : "match");

  for (const panel of views) {
    const film = panel.querySelector("video");
    const cover = panel.querySelector(".cover");
    const chapters = panel.querySelector(".chapters");
    const markers = [...chapters.querySelectorAll("button")];
    const message = panel.querySelector(".message");
    let pending = null, previous = -1;
    function seek() {
      if (pending !== null && film.readyState >= HTMLMediaElement.HAVE_METADATA) {
        film.currentTime = pending;
        pending = null;
      }
    }
    function mark() {
      let index = -1;
      for (let i=0; i<markers.length; ++i) {
        if (film.currentTime >= +markers[i].dataset.time) index = i;
      }
      if (previous === index) return;
      if (previous >= 0) markers[previous].removeAttribute("aria-current");
      if (index >= 0) markers[index].setAttribute("aria-current", "time");
      previous = index;
    }
    function start(time) {
      cover.hidden = true;
      message.hidden = true;
      film.controls = true;
      if (film.error) film.load();
      pending = time;
      seek();
      film.play().catch(error => {
        if (error.name !== "AbortError") message.hidden = false;
      });
    }
    cover.addEventListener("click", () => {
      start(null);
      film.focus({preventScroll: true});
    });
    for (const marker of markers) {
      marker.addEventListener("click", () => start(+marker.dataset.time));
    }
    film.addEventListener("loadedmetadata", seek);
    film.addEventListener("playing", () => {
      cover.hidden = true;
      message.hidden = true;
      film.controls = true;
      if (panel.hidden) film.pause();
    });
    film.addEventListener("timeupdate", mark);
    film.addEventListener("error", () => { message.hidden = false; });
    if (film.paused && !film.currentTime) {
      film.controls = false;
      cover.hidden = false;
    }
    chapters.hidden = false;
  }
  document.documentElement.classList.add("enhanced");
})();
