/* global Reveal, RevealNotes */

const qs = (selector, root = document) => root.querySelector(selector);
const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function getSlideTitle(section, index) {
  const timelineText = section?.getAttribute("data-timeline");
  if (timelineText && timelineText.trim()) return timelineText.trim();
  const heading = qs("h1, h2, h3", section);
  if (heading?.textContent?.trim()) return heading.textContent.trim();
  return `اسلاید ${index + 1}`;
}

function getSlideChapter(section) {
  const chapter = section?.getAttribute("data-chapter");
  if (chapter && chapter.trim()) return chapter.trim();
  return "ارائه";
}

function buildTimeline() {
  const timeline = qs("#deckTimeline");
  if (!timeline) return;

  const slides = qsa(".reveal .slides > section");
  const dotsWrap = qs(".deck-timeline__dots", timeline);
  const label = qs("#deckTimelineLabel", timeline);
  dotsWrap.innerHTML = "";

  slides.forEach((section, index) => {
    const title = getSlideTitle(section, index);
    const chapter = getSlideChapter(section);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "deck-dot";
    button.setAttribute("aria-label", `رفتن به اسلاید ${index + 1}: ${title}`);
    button.setAttribute("data-title", `${chapter} | ${title}`);
    button.addEventListener("click", () => {
      Reveal.slide(index);
      button.blur();
    });
    dotsWrap.appendChild(button);
  });

  function update() {
    const total = slides.length || 1;
    const { h = 0 } = Reveal.getIndices();
    const slideIndex = Math.max(0, Math.min(total - 1, h));
    const active = slides[slideIndex];
    const activeStyle = active ? getComputedStyle(active) : null;
    const accent = activeStyle?.getPropertyValue("--accent")?.trim();
    const accent2 = activeStyle?.getPropertyValue("--accent-2")?.trim();
    const accent3 = activeStyle?.getPropertyValue("--accent-3")?.trim();

    if (accent) timeline.style.setProperty("--accent", accent);
    if (accent2) timeline.style.setProperty("--accent-2", accent2);
    if (accent3) timeline.style.setProperty("--accent-3", accent3);

    timeline.style.setProperty("--progress", total === 1 ? 0 : slideIndex / (total - 1));

    const title = getSlideTitle(active, slideIndex);
    const chapter = getSlideChapter(active);
    label.textContent = `${slideIndex + 1} / ${total} | ${chapter} | ${title}`;

    const dots = qsa(".deck-dot", dotsWrap);
    dots.forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === slideIndex);
      dot.classList.toggle("is-done", idx < slideIndex);
    });
  }

  Reveal.on("ready", update);
  Reveal.on("slidechanged", update);
}

function setupEmbedModal() {
  const modal = qs("#embedModal");
  if (!modal) return;

  const frame = qs("#embedFrame", modal);
  const closeBtn = qs("#embedClose", modal);
  const openNewTab = qs("#embedOpenNewTab", modal);
  const urlCode = qs("#embedUrlCode", modal);

  let prevKeyboard = true;
  let prevTouch = true;

  function open(url) {
    const config = Reveal.getConfig ? Reveal.getConfig() : null;
    prevKeyboard = config?.keyboard ?? true;
    prevTouch = config?.touch ?? true;

    Reveal.configure({ keyboard: false, touch: false });

    urlCode.textContent = url;
    openNewTab.href = url;
    frame.src = url;
    modal.classList.add("is-open");
    closeBtn.focus();
  }

  function close() {
    modal.classList.remove("is-open");
    frame.src = "about:blank";
    Reveal.configure({ keyboard: prevKeyboard, touch: prevTouch });
  }

  closeBtn.addEventListener("click", close);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) close();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      close();
    }
  });

  qsa("[data-embed-url]").forEach((element) => {
    element.addEventListener("click", (event) => {
      event.preventDefault();
      const url = element.getAttribute("data-embed-url");
      if (url) open(url);
    });
  });
}

Reveal.initialize({
  hash: true,
  rtl: true,
  center: false,
  transition: "fade",
  backgroundTransition: "fade",
  controls: true,
  progress: false,
  slideNumber: false,
  width: 1920,
  height: 1080,
  margin: 0.055,
  plugins: [RevealNotes],
});

buildTimeline();
setupEmbedModal();

