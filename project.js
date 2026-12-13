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
  if (!overlay) return;
  overlay.dataset.open = open;
  overlay.style.pointerEvents = open ? "auto" : "none";
  overlay.style.clipPath = open ? "circle(150% at 100% 0%)" : "circle(0% at 100% 0%)";
  if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  if (label) label.textContent = open ? "Close" : "Menu";
  if (bar1) bar1.style.transform = open ? "translateY(5.5px) rotate(45deg)" : "";
  if (bar2) bar2.style.transform = open ? "translateY(-5.5px) rotate(-45deg)" : "";
  document.body.style.overflow = open ? "hidden" : "";
}
if (btn && overlay) {
  btn.setAttribute("aria-expanded", "false");
  btn.addEventListener("click", () => toggleMenu(overlay.dataset.open !== "true"));
}
document.querySelectorAll(".mobile-link").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
addEventListener("keydown", (event) => {
  if (event.key === "Escape" && overlay?.dataset.open === "true") toggleMenu(false);
});

// Hide saat scroll turun, show saat scroll naik
let lastY = scrollY;
addEventListener(
  "scroll",
  () => {
    if (overlay && overlay.dataset.open === "true") return;
    nav.style.transform = scrollY > lastY && scrollY > 120 ? "translateY(-100%)" : "translateY(0)";
    lastY = scrollY;
  },
  { passive: true },
);

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

const text = (value, fallback = "") => (typeof value === "string" && value.trim() ? value : fallback);
const image = (value, fallback = "src/img/thumbnail_lenna.jpg") => text(value, fallback);

async function loadProject() {
  try {
    const response = await fetch("projects.json");
    if (!response.ok) throw new Error(`Gagal memuat projects.json (${response.status})`);

    const data = await response.json();
    const projects = Array.isArray(data.projects) ? data.projects : [];
    const id = new URLSearchParams(window.location.search).get("id");
    const projectIndex = Math.max(
      projects.findIndex((item) => item.id === id),
      0,
    );
    const project = projects[projectIndex];
    if (!project) throw new Error("Data project tidak ditemukan");
    const nextProject = projects[(projectIndex + 1) % projects.length];

    const fallbackTitle = "Project";
    const title = text(project.title, fallbackTitle);
    const category = text(project.category);
    const nextProjectTitle = text(nextProject.title, fallbackTitle);

    document.title = `${title} - Akfal Shamid Yunantara`;
    document.querySelector("#hero-title").textContent = title;
    document.querySelector("#description-title").textContent = title;
    document.querySelector("#description-category").textContent = `[${category || "Project"}]`;
    document.querySelector("#project-description").textContent = text(project.description);

    const nextProjectLink = document.querySelector("#next-project-link");
    nextProjectLink.href = `project.html?id=${encodeURIComponent(nextProject.id)}`;
    document.querySelector("#next-project-title").textContent = nextProjectTitle;
    document.querySelector("#next-project-category").textContent = text(nextProject.category, "Project");
    const nextProjectImage = document.querySelector("#next-project-image");
    nextProjectImage.src = image(nextProject.hero?.image?.src);
    nextProjectImage.alt = text(nextProject.hero?.image?.alt, nextProjectTitle);

    const roles = Array.isArray(project.hero?.roles) ? project.hero.roles : [];
    const roleContainer = document.querySelector("#hero-roles");
    roleContainer.querySelectorAll("[data-role]").forEach((element, index) => {
      element.textContent = text(roles[index], index === 0 ? category : "Project");
    });

    const tags = Array.isArray(project.hero?.tags) ? project.hero.tags : [];
    document.querySelector("#hero-tag-1").textContent = text(tags[0], category || "Project");
    document.querySelector("#hero-tag-2").textContent = text(tags[1], "Portfolio");

    const heroImage = document.querySelector("#hero-image");
    heroImage.src = image(project.hero?.image?.src);
    heroImage.alt = text(project.hero?.image?.alt, title);

    const team = Array.isArray(project.team) ? project.team.filter((item) => item && item.trim()) : [];
    document.querySelector("#project-team").innerHTML = team
      .map((item) => `<p class="text-gray-400">${item.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char])}</p>`)
      .join("");
    document.querySelector("#individual-role").textContent = text(project.individualRole);

    const gallery = project.gallery || {};
    const top = document.querySelector("#gallery-top");
    top.src = image(gallery.top?.src);
    top.alt = text(gallery.top?.alt, `${title} preview`);

    const left = Array.isArray(gallery.left) ? gallery.left : [];
    const left1 = document.querySelector("#gallery-left-1");
    left1.src = image(left[0]?.src);
    left1.alt = text(left[0]?.alt, `${title} preview`);
    const left2 = document.querySelector("#gallery-left-2");
    left2.src = image(left[1]?.src);
    left2.alt = text(left[1]?.alt, `${title} preview`);

    const right = document.querySelector("#gallery-right");
    right.src = image(gallery.right?.src);
    right.alt = text(gallery.right?.alt, `${title} preview`);

    ["problem", "opportunity", "solution", "learnings"].forEach((sectionName) => {
      const section = project.sections?.[sectionName] || {};
      const label = sectionName.charAt(0).toUpperCase() + sectionName.slice(1);
      document.querySelector(`#${sectionName}-heading`).textContent = text(section.heading, title);
      document.querySelector(`#${sectionName}-text`).textContent = text(section.text);
      document.querySelector(`#${sectionName}-heading`).closest(".flex.flex-col").querySelector("p").textContent = `[${label}]`;
    });
  } catch (error) {
    console.error(error);
  }
}

loadProject();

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

// project
document.fonts.ready.then(() => {
  const sec = document.querySelector("#project-hero");
  if (!sec) return;
  const img = sec.querySelector(".tp-img");
  if (!img) return;
  const fades = sec.querySelectorAll(".tp-fade");

  if (!window.matchMedia("(min-width: 768px)").matches) {
    gsap.set(img, { clearProps: "all" });
    gsap.set(fades, { clearProps: "all" });
    return;
  }

  const run = () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec,
        start: "top top",
        end: "+=150%", // total jarak scroll selama pin
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    // teks atas dan bawah memudar di awal
    tl.to(fades, { autoAlpha: 0, duration: 3, ease: "none" }, 0)

      // gambar ke tengah layar dan membesar sampai menutup layar
      .to(
        img,
        {
          x: () => sec.clientWidth / 2 - (img.offsetLeft + img.offsetWidth / 2),
          y: () => sec.clientHeight / 2 - (img.offsetTop + img.offsetHeight / 2),
          scale: () => Math.max(sec.clientWidth / img.offsetWidth, sec.clientHeight / img.offsetHeight),
          borderRadius: 0,
          duration: 8,
          ease: "power2.inOut",
        },
        0,
      )

      // jeda: gambar penuh dan diam sebelum pin lepas
      .to({}, { duration: 2 }, 8);
  };

  // ukuran gambar harus sudah diketahui sebelum dihitung
  if (img.complete) run();
  else img.addEventListener("load", run);
});

// Project page text reveal
document.fonts.ready.then(() => {
  const hero = document.querySelector("#project-hero");
  const description = document.querySelector(".deskription");
  if (!hero || !description) return;

  const heroTextElements = gsap.utils.toArray("#project-hero .tp-fade:not(.role-outline) h1, #project-hero .tp-fade:not(.role-outline) p");

  heroTextElements.forEach((element, index) => {
    const split = SplitText.create(element, { type: "lines", mask: "lines" });

    gsap.from(split.lines, {
      yPercent: 100,
      autoAlpha: 0,
      duration: 0.8,
      ease: "power4.out",
      delay: index * 0.12,
    });
  });

  const descriptionTextElements = gsap.utils.toArray(".deskription h1, .deskription h2, .deskription p");

  descriptionTextElements.forEach((element) => {
    const split = SplitText.create(element, { type: "lines", mask: "lines" });

    gsap.from(split.lines, {
      yPercent: 100,
      duration: 0.8,
      ease: "power4.out",
      scrollTrigger: {
        trigger: element,
        start: "top 80%",
        once: true,
      },
    });
  });
});

// Image Project

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const opsi = { duration: 1.2, ease: "power3.out", clearProps: "clipPath" };

  // 1. Gambar atas: tersingkap dari bawah ke atas
  gsap.fromTo(
    ".js-top",
    { clipPath: "inset(100% 0% 0% 0%)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      ...opsi,
      scrollTrigger: { trigger: ".js-top", start: "top 85%" },
    },
  );

  // 2. Dua gambar kecil (kiri): tersingkap dari tengah ke kiri
  gsap.fromTo(
    ".js-left",
    { clipPath: "inset(0% 0% 0% 100%)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      ...opsi,
      stagger: 0.15,
      scrollTrigger: { trigger: "#galeri", start: "top 80%" },
    },
  );

  // 3. Gambar tinggi (kanan): tersingkap dari tengah ke kanan
  gsap.fromTo(
    ".js-right",
    { clipPath: "inset(0% 100% 0% 0%)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      ...opsi,
      scrollTrigger: { trigger: "#galeri", start: "top 80%" },
    },
  );

  window.addEventListener("load", () => ScrollTrigger.refresh());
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
