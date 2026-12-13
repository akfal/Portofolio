// scroll smooth
const lenis = new Lenis({
  lerp: 0.08, // makin kecil makin pelan dan licin (0.05 sampai 0.12)
  smoothWheel: true,
});

const nav = document.getElementById("site-nav");
const overlay = document.getElementById("menu-overlay");
const btn = document.getElementById("menu-btn");
const label = document.getElementById("menu-label");
const bar1 = document.getElementById("bar1");
const bar2 = document.getElementById("bar2");

// Jam live WIB
const clock = document.getElementById("clock");
const tick = () =>
  (clock.textContent = new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }));
tick();
setInterval(tick, 30000);

// Toggle menu mobile
function toggleMenu(open) {
  overlay.dataset.open = open;
  label.textContent = open ? "Close" : "Menu";
  bar1.style.transform = open ? "translateY(5.5px) rotate(45deg)" : "";
  bar2.style.transform = open ? "translateY(-5.5px) rotate(-45deg)" : "";
  document.body.style.overflow = open ? "hidden" : "";
}
btn.addEventListener("click", () => toggleMenu(overlay.dataset.open !== "true"));
document.querySelectorAll(".mobile-link").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));

// Hide saat scroll turun, show saat scroll naik
let lastY = scrollY;
addEventListener(
  "scroll",
  () => {
    if (overlay.dataset.open === "true") return;
    nav.style.transform = scrollY > lastY && scrollY > 120 ? "translateY(-100%)" : "translateY(0)";
    lastY = scrollY;
  },
  { passive: true },
);

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

// sinkronkan Lenis dengan ScrollTrigger
lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// bg dots
const GAP = 48,
  RADIUS = 150;
const supportsGridHover = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches;
const COLORS = ["#ec4899", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ef4444", "#06b6d4", "#facc15"];
const SHAPES = [
  "h-[22px] w-[22px] rounded-full",
  "h-[26px] w-[12px] rounded-[12px]",
  "h-[22px] w-[22px] [clip-path:polygon(50%_0,61%_35%,98%_35%,68%_57%,79%_91%,50%_70%,21%_91%,32%_57%,2%_35%,39%_35%)]",
  "h-[22px] w-[22px] [clip-path:polygon(50%_0,58%_30%,85%_15%,70%_42%,100%_50%,70%_58%,85%_85%,58%_70%,50%_100%,42%_70%,15%_85%,30%_58%,0_50%,30%_42%,15%_15%,42%_30%)]",
  "h-[22px] w-[22px] [clip-path:polygon(50%_0,58%_42%,100%_50%,58%_58%,50%_100%,42%_58%,0_50%,42%_42%)]",
];
const grid = document.getElementById("grid");
let items = [];
let DOT = "#c9c9c9";

function build() {
  grid.innerHTML = "";
  items = [];
  const gap = supportsGridHover ? GAP : 64;
  const cols = Math.max(1, Math.ceil(grid.clientWidth / gap));
  const rows = Math.max(1, Math.floor(grid.clientHeight / gap));
  grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  grid.style.gridAutoRows = gap + "px";
  for (let i = 0; i < cols * rows; i++) {
    const cell = document.createElement("div");
    cell.className = "cell grid place-items-center";
    const el = document.createElement("div");
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    el.className = "s " + SHAPES[Math.floor(Math.random() * SHAPES.length)];
    el.classList.add("bg-[var(--dot)]");
    if (supportsGridHover) {
      el.classList.add("will-change-transform");
      gsap.set(el, { scaleX: 0.22, scaleY: 0.22 });
    } else {
      el.style.transform = "scale(0.28)";
    }
    cell.appendChild(el);
    grid.appendChild(cell);
    const item = {
      el,
      color,
      cell,
      x: 0,
      y: 0,
      p: { v: 0 },
    };
    if (supportsGridHover) {
      item.scaleX = gsap.quickTo(el, "scaleX", { duration: 0.45, ease: "power3.out" });
      item.scaleY = gsap.quickTo(el, "scaleY", { duration: 0.45, ease: "power3.out" });
      item.rot = gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power3.out" });
      item.mix = gsap.quickTo(item.p, "v", {
        duration: 0.35,
        ease: "none",
        onUpdate: () => {
          el.style.backgroundColor = gsap.utils.interpolate(DOT, color, item.p.v);
        },
      });
    }
    items.push(item);
  }
  measure();
}

function measure() {
  const g = grid.getBoundingClientRect();
  items.forEach((it) => {
    const r = it.cell.getBoundingClientRect();
    it.x = r.left - g.left + r.width / 2;
    it.y = r.top - g.top + r.height / 2;
  });
}

function getDot() {
  return getComputedStyle(document.documentElement).getPropertyValue("--dot").trim() || "#c9c9c9";
}

function react(clientX, clientY) {
  const g = grid.getBoundingClientRect();
  const mx = clientX - g.left,
    my = clientY - g.top;
  const hoveredShape = document.elementFromPoint(clientX, clientY)?.closest(".s");
  const hoveredItem = items.find((it) => it.el === hoveredShape);
  DOT = getDot();
  for (const it of items) {
    const d = Math.hypot(mx - it.x, my - it.y);
    const s = Math.max(0, 1 - d / RADIUS);
    const e = s * s;
    const distanceFromHover = hoveredItem ? Math.hypot(it.x - hoveredItem.x, it.y - hoveredItem.y) : Infinity;
    const scaleProgress = Math.max(0, 1 - distanceFromHover / (GAP * 1.5));
    const scale = 0.22 + 0.78 * Math.pow(scaleProgress, 1.2);
    it.scaleX(scale);
    it.scaleY(scale);
    it.rot(e * 120);
    it.mix(Math.min(1, e * 3));
  }
}

function reset() {
  DOT = getDot();
  items.forEach((it) => {
    it.scaleX(0.22);
    it.scaleY(0.22);
    it.rot(0);
    it.mix(0);
  });
}

if (grid) {
  if (supportsGridHover) {
    grid.addEventListener("pointermove", (e) => react(e.clientX, e.clientY));
    grid.addEventListener("pointerleave", reset);
  } else {
    grid.style.pointerEvents = "none";
  }
  window.addEventListener("resize", () => {
    clearTimeout(window._t);
    window._t = setTimeout(build, 150);
  });

  build();
  if (supportsGridHover) {
    gsap.from(
      items.map((i) => i.cell),
      {
        opacity: 0,
        duration: 0.6,
        stagger: { amount: 1, from: "center", grid: "auto" },
      },
    );
  }
}
const dotsSections = document.getElementById("dots-sections");
function updateDotsVisibility() {
  if (!dotsSections || !grid) return;
  const bounds = dotsSections.getBoundingClientRect();
  const visible = bounds.bottom > 0 && bounds.top < window.innerHeight;
  grid.style.opacity = visible ? "1" : "0";
  grid.style.pointerEvents = supportsGridHover && visible ? "auto" : "none";
}
window.addEventListener("scroll", updateDotsVisibility, { passive: true });
window.addEventListener("resize", updateDotsVisibility);
updateDotsVisibility();
// Type Text
document.fonts.ready.then(() => {
  const typeTl = gsap.timeline({ delay: 0.3 });

  gsap.utils.toArray(".type-text").forEach((el) => {
    const split = SplitText.create(el, { type: "chars" });

    typeTl.from(
      split.chars,
      {
        autoAlpha: 0,
        duration: 0.01,
        stagger: 0.02, // jeda antar huruf, makin kecil makin cepat
        ease: "none",
      },
      0, // ketiga teks mulai bersamaan
    );
  });
});

// Scramble text
if (document.querySelector("#scramble-text-1")) {
  const tl = gsap.timeline({
    id: "text-scramble",
    defaults: { ease: "none" },
  });

  const cursorTl = gsap.timeline({ repeat: -1 });

  gsap.set("#scramble-text-original", {
    opacity: 0,
  });

  cursorTl
    .to("#scramble-cursor", {
      opacity: 0,
      duration: 0.1,
      ease: "none",
      delay: 0.2,
    })
    .to("#scramble-cursor", {
      opacity: 1,
      duration: 0.1,
      ease: "none",
      delay: 0.2,
    });

  tl.to("#scramble-text-1", {
    scrambleText: {
      text: "Hello I Design",
      chars: "lowerCase",
    },
    duration: 2,
  })
    .to("#scramble-text-2", {
      scrambleText: {
        text: "Interface & Build",
        chars: "lowerCase",
        speed: 0.1,
      },
      duration: 2,
    })
    .to("#scramble-text-3", {
      scrambleText: { text: " them for A website", chars: "lowerCase" },
      duration: 2,
    })
    .add(cursorTl);
}

// Animate About
document.fonts.ready.then(() => {
  gsap.utils.toArray(".text-about").forEach((el) => {
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      autoSplit: true,
      onSplit(split) {
        return gsap.from(split.lines, {
          yPercent: 100,
          duration: 0.8,
          ease: "power4.out",
          scrollTrigger: {
            trigger: el,
            start: "top 80%",
            once: true,
          },
        });
      },
    });
  });
});

// Education
document.fonts.ready.then(() => {
  const sec = document.querySelector("#education");
  if (!sec) return;

  // garis atas tumbuh dari kiri
  gsap.from(sec.querySelector(".edu-line"), {
    scaleX: 0,
    duration: 1.2,
    ease: "power3.inOut",
    scrollTrigger: { trigger: sec, start: "top 75%" },
  });

  // elemen naik satu per satu
  gsap.from(sec.querySelectorAll(".edu-in"), {
    y: 40,
    autoAlpha: 0,
    duration: 0.9,
    ease: "power3.out",
    stagger: 0.12,
    scrollTrigger: { trigger: sec, start: "top 70%" },
  });

  // IPK menghitung naik
  const gpa = sec.querySelector(".edu-gpa");
  const target = parseFloat(gpa.dataset.value);
  const counter = { v: 0 };

  gsap.to(counter, {
    v: target,
    duration: 1.6,
    ease: "power2.out",
    onUpdate: () => (gpa.textContent = counter.v.toFixed(2)),
    scrollTrigger: { trigger: gpa, start: "top 85%" },
  });
});

// role
Promise.all([document.fonts.load('700 40px "Doto"'), document.fonts.ready]).then(() => {
  const SPEED = 80; // kecepatan dalam px per detik, sama untuk semua baris

  const setup = (row, direction) => {
    const build = () => {
      gsap.killTweensOf(row);
      row.querySelectorAll("[data-clone]").forEach((el) => el.remove());
      gsap.set(row, { x: 0 });

      const base = [...row.children];
      const unitEls = [...base];

      // pemisah = elemen apa pun selain <p> (lingkaran, ikon </>, dll.)
      const sepSrc = base.find((el) => el.tagName !== "P");

      // satu set harus berakhir dengan pemisah, supaya jarak antar set sama
      if (sepSrc && base[base.length - 1].tagName === "P") {
        const closing = sepSrc.cloneNode(true);
        closing.dataset.clone = "";
        row.appendChild(closing);
        unitEls.push(closing);
      }

      const addSet = () =>
        unitEls.forEach((el) => {
          const c = el.cloneNode(true);
          c.dataset.clone = "";
          c.setAttribute("aria-hidden", "true");
          row.appendChild(c);
        });

      // satu klon dulu untuk mengukur lebar satu putaran
      addSet();
      const first = row.children[0].getBoundingClientRect();
      const next = row.children[unitEls.length].getBoundingClientRect();
      const unit = next.left - first.left;
      if (!unit) return;

      // tambah set sampai baris lebih lebar dari layar + satu putaran
      const sets = Math.ceil(row.parentElement.clientWidth / unit) + 1;
      for (let i = 2; i < sets; i++) addSet();

      gsap.fromTo(
        row,
        { x: direction === "left" ? 0 : -unit },
        {
          x: direction === "left" ? -unit : 0,
          duration: unit / SPEED,
          ease: "none",
          repeat: -1,
        },
      );
    };

    build();

    let t;
    window.addEventListener("resize", () => {
      clearTimeout(t);
      t = setTimeout(build, 200);
    });
  };

  document.querySelectorAll(".role-left").forEach((row) => setup(row, "left"));
  document.querySelectorAll(".role-right").forEach((row) => setup(row, "right"));
});
Promise.all([document.fonts.load('700 40px "Doto"'), document.fonts.ready]).then(() => {
  const section = document.querySelector("#tech-section");
  const track = section?.querySelector(".logo-track");
  if (!section || !track) return;
  const originals = [...track.querySelectorAll(":scope > svg")];
  if (!originals.length) return;
  const n = originals.length;

  const BIG = 128;
  const SMALL = 90;

  // samakan tinggi semua logo jadi BIG, lebar mengikuti rasio asli
  originals.forEach((svg) => {
    const w = parseFloat(svg.getAttribute("width"));
    const h = parseFloat(svg.getAttribute("height"));
    svg.style.height = BIG + "px";
    svg.style.width = (w / h) * BIG + "px";
    svg.style.flexShrink = "0";
  });

  // 3 set: [klon] [asli] [klon], supaya kiri dan kanan selalu terisi
  track.innerHTML = "";
  const items = [];
  const svgs = [];
  const shadows = [];

  [0, 1, 2].forEach((set) => {
    originals.forEach((svg) => {
      const node = set === 1 ? svg : svg.cloneNode(true);
      if (set !== 1) node.setAttribute("aria-hidden", "true");

      const wrap = document.createElement("div");
      wrap.className = "logo-item relative flex shrink-0 items-center justify-center";
      wrap.style.height = BIG + "px";

      const shadow = document.createElement("div");
      shadow.setAttribute("aria-hidden", "true");
      shadow.style.cssText = `
        position:absolute; left:50%; bottom:-34px;
        width:${BIG * 1.3}px; height:34px;
        pointer-events:none; opacity:0;
        background:
          radial-gradient(ellipse at center, rgba(0,0,0,.75) 0%, rgba(0,0,0,.35) 40%, transparent 70%),
          radial-gradient(ellipse at center, rgba(255,255,255,.10) 0%, transparent 75%);
        filter: blur(6px);
      `;

      wrap.appendChild(node);
      wrap.appendChild(shadow);
      track.appendChild(wrap);

      items.push(wrap);
      svgs.push(node);
      shadows.push(shadow);
    });
  });

  gsap.set(svgs, { scale: SMALL / BIG, opacity: 0.35, filter: "grayscale(1)" });
  gsap.set(shadows, { xPercent: -50 });

  // pusat = tengah section (bukan window.innerWidth, supaya scrollbar tidak ikut)
  const centerX = () => section.clientWidth / 2;
  const xFor = (i) => centerX() - (items[i].offsetLeft + items[i].offsetWidth / 2);

  // label nama tech
  const nameEl = section.querySelector(".tech-name");
  const countEl = section.querySelector(".tech-count");
  let current = -1;

  const setLabel = (i) => {
    if (i === current) return;
    current = i;
    nameEl.textContent = svgs[i].dataset.name || "";
    countEl.textContent = String((i % n) + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    gsap.fromTo(nameEl, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: "power2.out" });
  };

  const updateActive = () => {
    const x = gsap.getProperty(track, "x");
    const center = centerX();
    const range = items[1].offsetLeft - items[0].offsetLeft;
    let best = 0;
    let bestK = -1;

    items.forEach((el, i) => {
      const c = el.offsetLeft + el.offsetWidth / 2 + x;
      const d = Math.abs(c - center);
      const t = Math.max(0, 1 - d / range);
      const k = t * t * (3 - 2 * t);

      gsap.set(svgs[i], {
        scale: (SMALL + (BIG - SMALL) * k) / BIG,
        opacity: 0.35 + 0.65 * k,
        filter: `grayscale(${1 - k})`,
      });
      gsap.set(shadows[i], { scaleX: 0.5 + 0.5 * k, scaleY: 0.5 + 0.5 * k, opacity: k });

      if (k > bestK) {
        bestK = k;
        best = i;
      }
    });

    setLabel(best);
  };

  // pin + jeda di awal dan akhir
  const HOLD = 400;
  const MOVE = n * 300;

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => "+=" + (HOLD + MOVE + HOLD),
      pin: true,
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: updateActive,
      onRefresh: updateActive,
    },
  });

  tl.fromTo(track, { x: () => xFor(n) }, { x: () => xFor(n + n - 1), duration: MOVE }, HOLD).to({}, { duration: HOLD }, HOLD + MOVE); // jeda di akhir
});

// project
document.fonts.ready.then(() => {
  const sec = document.querySelector("#project");
  if (!sec) return;
  const list = sec.querySelector(".pj-list");
  if (!list) return;
  const rows = [...sec.querySelectorAll(".pj-row")];

  // judul masuk dari kiri dan kanan saat terlihat
  const reveal = {
    autoAlpha: 0,
    duration: 1,
    ease: "power3.out",
    scrollTrigger: { trigger: sec.querySelector(".pj-head"), start: "top 85%" },
  };
  gsap.from(sec.querySelectorAll(".pj-l"), { x: -200, ...reveal });
  gsap.from(sec.querySelectorAll(".pj-r"), { x: 200, ...reveal });

  // teks muncul saat baris mendekati tengah layar
  const update = () => {
    const center = window.innerHeight / 2;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;

    rows.forEach((row) => {
      if (isMobile) {
        gsap.set(row.querySelector(".pj-info"), { opacity: 1, x: 0 });
        gsap.set(row.querySelector(".pj-view"), { opacity: 1, x: 0 });
        return;
      }

      const r = row.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - center);

      const k = Math.max(0, 1 - d / (r.height * 0.6)); // 1 = tepat di tengah
      const t = k * k * (3 - 2 * k);

      gsap.set(row.querySelector(".pj-info"), { opacity: t, x: -(1 - t) * 40 });
      gsap.set(row.querySelector(".pj-view"), { opacity: t, x: (1 - t) * 40 });
    });
  };

  ScrollTrigger.create({
    trigger: list,
    start: "top bottom",
    end: "bottom top",
    onUpdate: update,
    onRefresh: update,
  });
});

// Sertifikat
document.fonts.ready.then(() => {
  // 1) section project diam, sertifikat naik menimpa
  if (document.querySelector("#project")) {
    const projectPin = gsap.matchMedia();
    projectPin.add("(min-width: 768px)", () => {
      ScrollTrigger.create({
        trigger: "#project",
        start: "bottom bottom", // pin saat dasar project mencapai dasar layar
        end: "+=100%", // selama sertifikat naik setinggi satu layar
        pin: true,
        pinSpacing: false, // sertifikat tidak terdorong, ia menimpa
        invalidateOnRefresh: true,
      });
    });
  }

  // 2) teks muncul baris demi baris
  gsap.utils.toArray("#sertifikat .cert-row").forEach((row) => {
    const textElements = row.matches("h1, h2, p") ? [row] : row.querySelectorAll("h1, h2, p");

    textElements.forEach((element) => {
      const split = SplitText.create(element, { type: "lines", mask: "lines" });

      gsap.from(split.lines, {
        yPercent: 100,
        duration: 0.8,
        ease: "power4.out",
        scrollTrigger: {
          trigger: row,
          start: "top 80%",
          once: true,
        },
      });
    });
  });
});

// Certificate PDF hover preview
const certificatePreview = document.querySelector("#certificate-preview");
const certificatePreviewFrame = certificatePreview?.querySelector("iframe");
const certificateLinks = document.querySelectorAll("#sertifikat a.cert-row[href$='.pdf']");

if (certificatePreview && certificatePreviewFrame && certificateLinks.length && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let previewVersion = 0;
  const moveX = gsap.quickTo(certificatePreview, "x", { duration: 0.3, ease: "power3.out" });
  const moveY = gsap.quickTo(certificatePreview, "y", { duration: 0.3, ease: "power3.out" });

  const positionPreview = (event) => {
    const { width, height } = certificatePreview.getBoundingClientRect();
    let x = event.clientX + 24;
    let y = event.clientY + 24;

    if (x + width > window.innerWidth - 12) x = event.clientX - width - 24;
    if (y + height > window.innerHeight - 12) y = event.clientY - height - 24;

    moveX(Math.max(12, Math.min(x, window.innerWidth - width - 12)));
    moveY(Math.max(12, Math.min(y, window.innerHeight - height - 12)));
  };

  certificateLinks.forEach((link) => {
    link.addEventListener("pointerenter", (event) => {
      previewVersion += 1;
      certificatePreviewFrame.src = `${link.href}#toolbar=0&navpanes=0&scrollbar=0`;
      positionPreview(event);
      gsap.to(certificatePreview, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "power3.out" });
    });

    link.addEventListener("pointermove", positionPreview);

    link.addEventListener("pointerleave", () => {
      const leavingVersion = ++previewVersion;
      gsap.to(certificatePreview, {
        autoAlpha: 0,
        scale: 0.94,
        duration: 0.2,
        ease: "power2.out",
        onComplete: () => {
          if (leavingVersion === previewVersion) certificatePreviewFrame.removeAttribute("src");
        },
      });
    });
  });
}

// Animate Contact
document.fonts.ready.then(() => {
  gsap.utils.toArray(".contact-content h1, .contact-content p").forEach((el) => {
    const split = SplitText.create(el, { type: "lines", mask: "lines" });

    gsap.from(split.lines, {
      yPercent: 100,
      duration: 0.8,
      ease: "power4.out",
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        once: true,
      },
    });
  });
});

if (document.querySelector("#contact") && document.querySelector("#footer")) {
  ScrollTrigger.create({
    trigger: "#contact",
    start: "top bottom",
    endTrigger: "#footer",
    end: "bottom bottom",
    toggleClass: {
      targets: "#site-nav",
      className: "nav-solid",
    },
  });
}

Promise.all([document.fonts.ready, document.fonts.load('700 40px "Doto"')]).then(() => {
  requestAnimationFrame(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
  });
});
