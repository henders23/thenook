// A searchable HTML route remains available even with WebGL disabled.
export function catalogue(items, message) {
  document.body.innerHTML =
    '<main id="catalogue"><small>Paul Hendrie</small><h1>The Nook</h1><p></p><input type="search" aria-label="Search projects" placeholder="Search all projects"><section></section><button id="retry">Try 3D again</button></main>';
  const root = document.querySelector("#catalogue");
  root.querySelector("p").textContent = message;
  const input = root.querySelector("input"),
    list = root.querySelector("section");
  function render() {
    const matches = items.filter((a) =>
      (a.title + " " + a.tag)
        .toLowerCase()
        .includes(input.value.trim().toLowerCase()),
    );
    list.textContent = matches.length
      ? ""
      : "No matches. Try a different search.";
    for (const a of matches) {
      const el = document.createElement("article"),
        link = document.createElement(a.url ? "a" : "strong"),
        body = document.createElement("p");
      link.textContent = a.title + (a.url ? " ↗" : " · In development");
      if (a.url) {
        link.href = a.url;
        link.target = "_blank";
        link.rel = "noopener";
      }
      body.textContent = a.desc;
      el.append(link, body);
      list.append(el);
    }
  }
  input.oninput = render;
  render();
  root.querySelector("button").onclick = () => location.reload();
}
