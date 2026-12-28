(() => {
  const film = document.querySelector("#film");
  const cover = document.querySelector("#play");
  const chapters = document.querySelector(".chapters");
  const message = document.querySelector("#message");
  const markers = [...chapters.querySelectorAll("button")];
  let pending = null;

  function seek() {
    if (pending !== null && film.readyState >= HTMLMediaElement.HAVE_METADATA) {
      film.currentTime = pending;
      pending = null;
    }
  }

  function start(time) {
    message.hidden = true;
    cover.hidden = true;
    film.controls = true;
    if (film.error) film.load();
    pending = time;
    seek();
    // Stay inside the click event so browsers can enable audio on the first play.
    film.play().catch(error => {
      if (error.name !== "AbortError") message.hidden = false;
    });
  }

  let previous = -1;
  function markChapter() {
    let index = -1;
    for (let i = 0; i < markers.length; i++) {
      if (film.currentTime >= Number(markers[i].dataset.time)) index = i;
    }
    if (index === previous) return;
    if (previous >= 0) markers[previous].removeAttribute("aria-current");
    if (index >= 0) markers[index].setAttribute("aria-current", "time");
    previous = index;
  }

  cover.addEventListener("click", () => {
    start(null);
    film.focus({preventScroll: true});
  });
  for (const marker of markers) {
    marker.addEventListener("click", () => start(Number(marker.dataset.time)));
  }
  film.addEventListener("loadedmetadata", seek);
  film.addEventListener("playing", () => {
    message.hidden = true;
    cover.hidden = true;
    film.controls = true;
  });
  film.addEventListener("timeupdate", markChapter);
  film.addEventListener("error", () => { message.hidden = false; });

  // Use the native player even when scripts are unavailable.
  if (film.paused && film.currentTime === 0) {
    film.controls = false;
    cover.hidden = false;
  }
  chapters.hidden = false;
})();
