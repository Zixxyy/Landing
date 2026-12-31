const viewer = document.querySelector("dialog");
const pre = viewer.querySelector("pre");
const code = viewer.querySelector("code");
const wrap = viewer.querySelector("input");
const lines = document.getElementById("lines");
const raw = document.getElementById("raw");
let request;

wrap.addEventListener("change", () => {
  pre.classList.toggle("wrap-lines", wrap.checked);
});

document.getElementById("close").addEventListener("click", () => viewer.close());
viewer.addEventListener("close", () => request?.abort());

document.querySelector(".log").addEventListener("click", async (event) => {
  const link = event.target.closest("[data-source]");
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (location.protocol === "file:") return;
  event.preventDefault();

  const revision = link.closest("article").id.slice(2);
  document.getElementById("file-title").textContent = link.textContent + " · " + revision;
  raw.href = link.href;
  lines.textContent = "";
  code.textContent = "Loading…";
  pre.classList.toggle("wrap-lines", wrap.checked);
  viewer.showModal();
  pre.scrollTo(0, 0);

  request = new AbortController();
  try {
    const response = await fetch(link.href, { signal: request.signal });
    if (!response.ok) throw new Error(response.status);
    const source = await response.text();
    // Never run the archived HTML, CSS or scripts.
    code.textContent = source;
    lines.textContent = source.trimEnd().split("\n").length + " lines";
  } catch (error) {
    if (error.name !== "AbortError") code.textContent = "Couldn’t load this file. Try the plain text link above.";
  }
});
