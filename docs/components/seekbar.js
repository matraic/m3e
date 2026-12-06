document.addEventListener("DOMContentLoaded", async () => {
  await window.m3eShowcase.webReady;

  const seekbar = document.querySelector("#wavy-seekbar");
  const playback = document.querySelector("#playback");
  const position = document.querySelector("#position");
  const formatTime = (value) => `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, "0")}`;
  seekbar.displayWith = formatTime;
  const updatePosition = () => {
    position.textContent = `${formatTime(seekbar.value)} / ${formatTime(seekbar.max)}`;
    seekbar.ariaValueText = `${formatTime(seekbar.value)} of ${formatTime(seekbar.max)}`;
  };

  playback.addEventListener("click", () => {
    seekbar.playing = !seekbar.playing;
    playback.textContent = seekbar.playing ? "Pause" : "Play";
  });
  seekbar.addEventListener("input", updatePosition);
  updatePosition();

  const dimensionsDemo = document.querySelector("#seekbar-dimensions-demo");
  if (!dimensionsDemo) throw new Error("The seekbar dimensions demo is missing.");

  for (const dimension of ["track-height", "handle-width", "handle-height"]) {
    const thumb = document.querySelector(`#seekbar-${dimension}`);
    const display = document.querySelector(`#seekbar-${dimension}-value`);
    if (!thumb || !display) throw new Error(`The seekbar ${dimension} control is missing.`);

    const updateDimension = () => {
      const value = `${thumb.value}px`;
      dimensionsDemo.style.setProperty(`--m3e-seekbar-${dimension}`, value);
      display.textContent = value;
      thumb.ariaValueText = `${thumb.value} pixels`;
    };

    thumb.addEventListener("input", updateDimension);
    updateDimension();
  }

  const media = document.querySelector("#media-video");
  const mediaSeekbar = document.querySelector("#media-seekbar");
  const mediaPlayback = document.querySelector("#media-playback");
  const mediaPosition = document.querySelector("#media-position");
  const mediaError = document.querySelector("#media-error");
  const updateMedia = (e) => {
    const available = Number.isFinite(media.duration) && media.duration > 0 && !media.error;
    mediaPlayback.disabled = !available;
    mediaPlayback.textContent = media.paused || media.ended ? "Play" : "Pause";
    const value = e?.type === "input" || mediaSeekbar.seeking ? mediaSeekbar.value : media.currentTime;
    mediaPosition.textContent = `${formatTime(value)} / ${formatTime(available ? media.duration : 0)}`;
  };

  mediaPlayback.addEventListener("click", async () => {
    if (!media.paused && !media.ended) {
      media.pause();
      return;
    }
    mediaError.hidden = true;
    try {
      await media.play();
    } catch (error) {
      console.error("Unable to play the seekbar video example:", error);
      mediaError.textContent = "Unable to play video. Check your connection and try again.";
      mediaError.hidden = false;
      updateMedia();
    }
  });
  for (const event of ["input", "change", "pointercancel", "lostpointercapture"]) {
    mediaSeekbar.addEventListener(event, updateMedia);
  }
  for (const event of [
    "loadedmetadata",
    "durationchange",
    "timeupdate",
    "play",
    "pause",
    "seeking",
    "seeked",
    "ended",
    "emptied",
  ]) {
    media.addEventListener(event, updateMedia);
  }
  const showLoadError = () => {
    console.error("Unable to load the seekbar video example:", media.error);
    mediaError.textContent = "Unable to load video. Check your connection and reload the page.";
    mediaError.hidden = false;
    updateMedia();
  };
  media.addEventListener("error", showLoadError);
  if (media.error) showLoadError();
  updateMedia();
});
