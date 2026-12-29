const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
}));

const setText = (id, value) => {
  const element = document.getElementById(id);
  if (element && typeof value === "string") element.textContent = value;
};

function safeLink(value) {
  if (!value) return null;
  if (value.startsWith("/uploads/")) return value;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch { return null; }
}

function renderEntries(containerId, entries, emptyMessage) {
  const container = document.getElementById(containerId);
  container.replaceChildren();
  if (!Array.isArray(entries) || entries.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-note";
    empty.textContent = emptyMessage;
    container.append(empty);
    return;
  }
  entries.forEach(entry => {
    const card = document.createElement("article");
    card.className = "work-entry";
    if (entry.image) {
      const image = document.createElement("img");
      image.className = "entry-image";
      image.src = entry.image;
      image.alt = entry.title || "Creative work";
      card.append(image);
    }
    if (entry.title) {
      const heading = document.createElement("h3");
      heading.textContent = entry.title;
      card.append(heading);
    }
    if (entry.description) {
      const description = document.createElement("p");
      description.textContent = entry.description;
      card.append(description);
    }
    const link = safeLink(entry.url);
    if (link) {
      const anchor = document.createElement("a");
      anchor.className = "entry-link";
      anchor.href = link;
      anchor.textContent = "View work ↗";
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      card.append(anchor);
    }
    const audio = safeLink(entry.audio);
    if (audio) {
      const player = document.createElement("audio");
      player.controls = true;
      player.src = audio;
      card.append(player);
    }
    const attachment = safeLink(entry.attachment);
    if (attachment) {
      const anchor = document.createElement("a");
      anchor.className = "entry-link";
      anchor.href = attachment;
      anchor.textContent = "Read / open PDF ↗";
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      card.append(anchor);
    }
    container.append(card);
  });
}

fetch("data/site.json")
  .then(response => {
    if (!response.ok) throw new Error("Website content could not be loaded.");
    return response.json();
  })
  .then(data => {
    const mapping = {
      eyebrow:"intro-eyebrow", titleFirst:"title-first", titleSecond:"title-second", introCopy:"intro-copy",
      exploreText:"explore-text", musicHeading:"music-heading", musicNote:"music-note", musicIntro:"music-intro",
      writingHeading:"writing-heading", writingNote:"writing-note", writingIntro:"writing-intro",
      visualHeading:"visual-heading", visualNote:"visual-note", visualIntro:"visual-intro",
      aboutEyebrow:"about-eyebrow", aboutHeadingFirst:"about-heading-first", aboutHeadingSecond:"about-heading-second",
      aboutText:"about-text", contactEyebrow:"contact-eyebrow", contactHeading:"contact-heading", contactNote:"contact-note"
    };
    Object.entries(mapping).forEach(([key, id]) => setText(id, data[key]));
    renderEntries("music-items", data.musicItems, "No music links added yet.");
    renderEntries("writing-items", data.writingItems, "No writing links added yet.");
    renderEntries("visual-items", data.visualItems, "No images or projects added yet.");
    if (data.email) {
      const email = document.getElementById("contact-email");
      email.hidden = false;
      email.href = "mailto:" + data.email;
      email.textContent = data.email;
    }
  })
  .catch(error => console.error(error));
