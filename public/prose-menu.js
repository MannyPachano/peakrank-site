/*
 * The sticky menu of a long page's H2s (mail 037).
 *
 * It is built here rather than written into each page because the headings are
 * already in the markup: a hand-written list is one more thing to keep in step,
 * and it goes stale the first time a heading is reworded.
 *
 * Above 1100px only. Below that the menu is display:none, so building it would
 * be work for nothing; the resize listener builds it if the window grows.
 */
(function () {
  "use strict";

  var WIDE = window.matchMedia("(min-width: 1101px)");
  var built = false;

  function slug(text, used) {
    var base = text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "section";
    var id = base;
    var n = 2;
    while (used[id]) id = base + "-" + n++;
    used[id] = true;
    return id;
  }

  function build() {
    if (built) return;

    var article = document.querySelector(".article, .post-article");
    if (!article) return;

    var shell = article.parentElement;
    if (!shell) return;

    // The article's own H2s, and the ones its FAQ and its trade and city lists
    // keep one level down. Not every H2: an example or a card is not a section.
    var heads = Array.prototype.slice.call(
      article.querySelectorAll(":scope > h2, .page-faq > h2, .areas-served > h2"),
    );
    // Two entries is a list of two things, not a menu worth a column.
    if (heads.length < 3) return;

    var used = {};
    var k;
    for (k = 0; k < heads.length; k++) {
      if (heads[k].id) used[heads[k].id] = true;
    }

    var nav = document.createElement("nav");
    nav.className = "prose-menu";
    nav.setAttribute("aria-label", "On this page");

    var title = document.createElement("p");
    title.className = "prose-menu-title";
    title.textContent = "On this page";
    nav.appendChild(title);

    var list = document.createElement("ol");
    var links = [];

    for (k = 0; k < heads.length; k++) {
      var h = heads[k];
      if (!h.id) h.id = slug(h.textContent.trim(), used);
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = h.textContent.trim();
      li.appendChild(a);
      list.appendChild(li);
      links.push(a);
    }

    nav.appendChild(list);

    /*
     * Put everything that was already in the shell into one wrapper, so the
     * two-column grid below always has exactly two children: the reading
     * column and the menu.
     *
     * Without this the grid lays the shell's children out in source order, and
     * a shell with more than one of them puts the wrong thing in the 220px
     * menu column. On a blog post, whose shell holds a title block as well as
     * the article, that is what happened: the title took the reading column
     * and the article itself was laid out 220px wide, which is about 24
     * characters a line. The menu then landed on the row below, full width,
     * where it could not stick to anything.
     *
     * Wrapping also gives the menu a grid area as tall as the whole article,
     * which is the distance it needs to travel while sticking.
     */
    var main = document.createElement("div");
    main.className = "prose-main";
    while (shell.firstChild) main.appendChild(shell.firstChild);
    shell.appendChild(main);

    shell.classList.add("article-shell");
    shell.appendChild(nav);
    built = true;

    /*
     * Highlight the heading the reader is in, not merely the one on screen.
     * A heading is "current" once it has passed the top band and until the
     * next one does, so the last section stays lit at the foot of the page
     * where no heading is visible at all.
     */
    var current = -1;

    function mark() {
      var at = -1;
      for (var i = 0; i < heads.length; i++) {
        if (heads[i].getBoundingClientRect().top <= 140) at = i;
        else break;
      }
      if (at === current) return;
      if (current >= 0) links[current].removeAttribute("aria-current");
      current = at;
      if (current >= 0) links[current].setAttribute("aria-current", "true");
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        mark();
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    mark();
  }

  function check() {
    if (WIDE.matches) build();
  }

  check();
  if (WIDE.addEventListener) WIDE.addEventListener("change", check);
})();
