/* 手机图片按文档视口加载，并保留原图作为回退。 */
(function () {
  const App = window.App;
  const data = window.MOBILE_IMAGE_DATA;
  const jobs = new WeakMap();
  const pending = new Set();
  const usePhoneImages = () => App.isCompact() || App.isPhone();
  let timer;
  function checkImages() {
    if (!pending.size || timer) return;
    timer = setTimeout(() => {
      timer = null;
      for (const img of pending) {
        if (!img.isConnected) { pending.delete(img); continue; }
        const r = img.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom < -380 || r.top > innerHeight + 380 || r.right < -80 || r.left > innerWidth + 80) continue;
        pending.delete(img);
        jobs.get(img)?.start();
      }
    }, 45);
  }
  addEventListener("scroll", checkImages, { capture: true, passive: true });
  addEventListener("resize", checkImages);
  document.addEventListener("click", checkImages);

  function set(img, source, { eager = false, original = false } = {}) {
    if (!usePhoneImages() || !source) { if (source) img.src = source; return; }
    const same = jobs.get(img);
    if (same?.source === source) return;
    same?.dispose();
    const meta = data[source.split("?")[0]];
    const candidate = (!original && meta?.[2]) || source;
    const fallback = `${source}${source.includes("?") ? "&" : "?"}mobile-retry=1`;
    const box = img.matches(".portrait__photo, .tone") ? null : img.closest(".wcard__img, .w-fig__frame, .sh-phone__screen, .sh-hero__fig, .home__letter, .kh-flip__front, .portrait");
    if (meta && img.closest(".w-fig__frame")) img.style.aspectRatio = `${meta[0]} / ${meta[1]}`;
    let retried = false;
    const mark = (state) => {
      img.dataset.mobileImage = state;
      if (box) {
        box.classList.add("mobile-image-box");
        box.dataset.mediaState = state;
      }
    };
    const onLoad = () => { if (img.naturalWidth) { mark("ready"); checkImages(); } };
    const onError = () => {
      if (!retried) { retried = true; img.src = fallback; }
      else mark("error");
    };
    const job = {
      source,
      dispose() {
        pending.delete(img);
        img.removeEventListener("load", onLoad);
        img.removeEventListener("error", onError);
      },
      start() {
        mark("loading");
        img.loading = "eager";
        img.src = candidate;
        if (img.complete && img.naturalWidth) onLoad();
      },
    };
    jobs.set(img, job);
    img.addEventListener("load", onLoad);
    img.addEventListener("error", onError);
    if (eager) job.start();
    else {
      mark("waiting");
      img.removeAttribute("src");
      pending.add(img);
      checkImages();
    }
  }

  App.mobileImages = {
    set,
    prepare(root) {
      if (!usePhoneImages()) return;
      root.querySelectorAll("img[src]").forEach((img) => {
        const source = img.getAttribute("src");
        if (data[source] && !img.classList.contains("tone")) set(img, source, { eager: !!img.closest(".home__letter") });
      });
    },
  };
  App.mobileImages.prepare(document.getElementById("screenScroll"));
})();
