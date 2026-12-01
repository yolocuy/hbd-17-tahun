/* ==========================================================================
   KONFIGURASI UTAMA
   Ubah semua teks, tanggal lahir, sandi, foto, dan lagu di objek CONFIG ini.
   ========================================================================== */
var CONFIG = {
  // Nama penerima kejutan
  name: "Viaa",

  // Tanggal lahir format YYYY-MM-DD (umur dihitung otomatis dari tanggal ini)
  birthDate: "2009-12-14",

  // Kata sandi — tidak peka huruf besar-kecil & spasi diabaikan
  password: "142825",

  // Path file media
  musicSrc: "musik/lagu.mp3",
  musicVolume: 0.6,
  giftSrc: "gambar/hadiah.gif",

  // Teks layar sandi
  lockTitle: "Ayoo di bukaa kado naa :P",
  lockSubtitle: "Masukkan kata sandi naa duluuu",
  wrongPasswordMessage: "Huhuhu kata sandi nya salah niehh \uD83D\uDC9D",

  // Subteks hero
  heroSubtext: "Terima kasih sudah hadir dan membuat setiap hari terasa lebih hangat.",

  // 8 foto galeri
  photos: [
    { src: "foto/1.jpeg", caption: "Momen pertama kita yang selalu bikin senyum sendiri.", width: 600, height: 800 },
    { src: "foto/2.jpeg", caption: "Senyum favoritku di setiap suasana.", width: 600, height: 800 },
    { src: "foto/3.jpeg", caption: "Jalan sore tanpa rencana, tapi selalu seru bareng kamu.", width: 600, height: 800 },
    { src: "foto/4.jpeg", caption: "Kopi hangat, obrolan ringan, dan tawa yang nggak ada habisnya.", width: 600, height: 800 },
    { src: "foto/5.jpeg", caption: "Hari biasa jadi terasa istimewa kalau ada kamu.", width: 600, height: 800 },
    { src: "foto/6.jpeg", caption: "Salah satu foto yang paling sering aku lihat ulang.", width: 600, height: 800 },
    { src: "foto/7.jpeg", caption: "Langkah kecil bersama menuju banyak mimpi ke depan.", width: 600, height: 800 },
    { src: "foto/8.jpeg", caption: "Semoga selalu ada cerita manis baru di tahun-tahun berikutnya.", width: 600, height: 800 }
  ],

  // Ucapan — pisahkan paragraf dengan \n\n
  message:
    "Selamat ulang tahun ya, sayang <3.\n\n" +
    "Di hari spesialmu ini, aku cuma mau bilang terima kasih karena sudah jadi rumah paling nyaman buat aku pulang dan cerita.\n\n" +
    "Semoga semua hal baik yang sedang kamu perjuangkan pelan-pelan terwujud, sehat selalu, dan bahagia terus setiap harinya.\n\n" +
    "Aku selalu ada di sini buat merayakan setiap langkah kecil maupun besarmu.",

  // Tanda tangan
  signature: "Dengan penuh sayang, Aku \uD83E\uFA77"
};

/* ==========================================================================
   INISIALISASI
   ========================================================================== */
(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isUnlocked = false;
  var audioAvailable = true;
  var heartTimerId = null;

  /* -- Elemen DOM -- */
  var body          = document.body;
  var audio         = document.getElementById("bg-music");
  var musicToggle   = document.getElementById("music-toggle");
  var effectsLayer  = document.getElementById("effects-layer");

  var lockScreen    = document.getElementById("lock-screen");
  var lockCard      = lockScreen ? lockScreen.querySelector(".lock-card") : null;
  var lockTitle     = document.getElementById("lock-title");
  var lockSubtitle  = document.getElementById("lock-subtitle");
  var lockForm      = document.getElementById("lock-form");
  var passwordInput = document.getElementById("password-input");
  var lockError     = document.getElementById("lock-error");
  var giftMedia     = document.getElementById("gift-media");

  var mainContent   = document.getElementById("main-content");
  var ageBadge      = document.querySelector(".age-badge");
  var ageNumberEl   = document.getElementById("age-number");
  var ageInlineEl   = document.getElementById("age-inline");
  var recipientNameEl = document.getElementById("recipient-name");
  var greetingEl    = document.getElementById("birthday-greeting");
  var heroSubtextEl = document.getElementById("hero-subtext");
  var scrollHintEl  = document.querySelector(".scroll-hint");
  var photoListEl   = document.getElementById("photo-list");
  var letterCard    = document.getElementById("letter-card");
  var letterBody    = document.getElementById("letter-body");
  var letterSignature = document.getElementById("letter-signature");

  /* ==========================================================================
     UTILITAS
     ========================================================================== */

  // Hapus spasi & ubah ke huruf kecil
  function normalizePassword(value) {
    return String(value || "").replace(/\s+/g, "").toLowerCase();
  }

  // Hitung umur dari YYYY-MM-DD
  function calculateAge(birthDateStr) {
    var parts = String(birthDateStr || "").split("-").map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return 0;
    var year = parts[0], month = parts[1], day = parts[2];
    var today = new Date();
    var age = today.getFullYear() - year;
    var monthDiff = today.getMonth() + 1 - month;
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) age -= 1;
    return Math.max(0, age);
  }

  /* ==========================================================================
     AUDIO
     ========================================================================== */

  function setupAudio() {
    if (!audio) return;
    audio.volume = typeof CONFIG.musicVolume === "number" ? CONFIG.musicVolume : 0.6;
    audio.loop = true;
    if (!CONFIG.musicSrc) { audioAvailable = false; return; }
    audio.src = CONFIG.musicSrc;
    audio.addEventListener("error", function () {
      audioAvailable = false;
      updateMusicButtonUI();
    });
  }

  function updateMusicButtonUI() {
    if (!musicToggle) return;
    if (!audioAvailable) {
      musicToggle.classList.add("is-muted");
      musicToggle.setAttribute("aria-pressed", "true");
      musicToggle.setAttribute("aria-label", "Musik tidak tersedia");
      return;
    }
    var muted = !audio || audio.muted || audio.paused;
    musicToggle.classList.toggle("is-muted", muted);
    musicToggle.setAttribute("aria-pressed", String(muted));
    musicToggle.setAttribute("aria-label", muted ? "Nyalakan musik latar" : "Matikan musik latar");
  }

  // Dipanggil di dalam event klik agar browser ponsel mengizinkan audio
  function startMusicFromGesture() {
    if (!audio || !audioAvailable || !audio.src) return;
    try {
      audio.muted = false;
      var p = audio.play();
      if (p && typeof p.then === "function") {
        p.then(updateMusicButtonUI).catch(function () { updateMusicButtonUI(); });
      } else {
        updateMusicButtonUI();
      }
    } catch (e) {
      audioAvailable = false;
      updateMusicButtonUI();
    }
  }

  /* ==========================================================================
     ANIMASI HADIAH
     ========================================================================== */

  function setupGiftMedia() {
    var src = String(CONFIG.giftSrc || "").trim();
    if (!src) return;
    var fallback = giftMedia.innerHTML;
    var isVideo = /\.(mp4|webm)(\?.*)?$/i.test(src);

    if (isVideo) {
      var vid = document.createElement("video");
      vid.src = src; vid.autoplay = true; vid.loop = true;
      vid.muted = true; vid.playsInline = true;
      vid.setAttribute("aria-label", "Animasi hadiah");
      vid.addEventListener("error", function () { giftMedia.innerHTML = fallback; });
      giftMedia.innerHTML = ""; giftMedia.appendChild(vid);
      return;
    }

    if (/\.(gif|png|jpe?g|webp|svg)(\?.*)?$/i.test(src)) {
      var img = document.createElement("img");
      img.src = src; img.alt = "Animasi hadiah ulang tahun";
      img.width = 144; img.height = 144;
      img.addEventListener("error", function () { giftMedia.innerHTML = fallback; });
      giftMedia.innerHTML = ""; giftMedia.appendChild(img);
    }
  }

  /* ==========================================================================
     PARTIKEL (konfeti & hati) — hanya transform & opacity
     ========================================================================== */

  function spawnParticles(count, mode) {
    if (prefersReducedMotion || !effectsLayer) return;
    var colors = ["#ff6b93","#ff9ebb","#ffd166","#cdb4db","#ffc8dd"];
    var hearts  = ["\uD83E\uFA77","\uD83D\uDC97","\uD83D\uDC9D"];
    var vw = window.innerWidth, vh = window.innerHeight;

    for (var i = 0; i < count; i++) {
      (function(idx) {
        var el = document.createElement("span");
        el.className = "particle";

        if (mode === "hearts") {
          el.textContent = hearts[idx % hearts.length];
          el.style.fontSize = (14 + (idx % 4) * 4) + "px";
        } else {
          var size = 7 + (idx % 5) * 2;
          el.style.width = size + "px";
          el.style.height = Math.round(size * 0.65) + "px";
          el.style.borderRadius = idx % 3 === 0 ? "50%" : "2px";
          el.style.backgroundColor = colors[idx % colors.length];
        }

        var startX = mode === "burst" ? vw * 0.5 + (Math.random() - 0.5) * 60 : Math.random() * vw;
        var startY = mode === "burst" ? vh * 0.42 : -24 - Math.random() * 40;
        var driftX = (Math.random() - 0.5) * (mode === "burst" ? vw * 0.85 : 90);
        var endY   = mode === "burst" ? vh * (0.25 + Math.random() * 0.65) : vh + 40;
        var rot    = (Math.random() - 0.5) * 540;
        var dur    = mode === "burst" ? 1100 + Math.random() * 700 : 2800 + Math.random() * 1400;
        var delay  = Math.random() * (mode === "burst" ? 180 : 500);

        effectsLayer.appendChild(el);

        if (typeof el.animate === "function") {
          var anim = el.animate([
            { transform: "translate3d("+startX+"px,"+startY+"px,0) scale(0.8) rotate(0deg)", opacity: 0.95 },
            { transform: "translate3d("+(startX+driftX)+"px,"+endY+"px,0) scale(1) rotate("+rot+"deg)", opacity: 0 }
          ], { duration: dur, delay: delay, easing: "cubic-bezier(0.2,0.7,0.3,1)", fill: "forwards" });
          anim.onfinish = function() { el.remove(); };
        } else {
          el.remove();
        }
      })(i);
    }
  }

  // Partikel hati keluar dari titik sentuh
  function spawnParticlesAt(count, cx, cy) {
    if (prefersReducedMotion || !effectsLayer) return;
    var hearts = ["\uD83E\uFA77","\uD83D\uDC97","\uD83D\uDC9D","\u2665"];

    for (var i = 0; i < count; i++) {
      (function(idx) {
        var el = document.createElement("span");
        el.className = "particle";
        el.textContent = hearts[idx % hearts.length];
        el.style.fontSize = (14 + (idx % 3) * 4) + "px";

        var driftX = (Math.random() - 0.5) * 70;
        var driftY = -(40 + Math.random() * 60);
        var dur    = 900 + Math.random() * 500;
        var delay  = Math.random() * 180;
        effectsLayer.appendChild(el);

        if (typeof el.animate === "function") {
          var anim = el.animate([
            { transform: "translate3d("+cx+"px,"+cy+"px,0) scale(0.6)", opacity: 0.95 },
            { transform: "translate3d("+(cx+driftX)+"px,"+(cy+driftY)+"px,0) scale(1.2)", opacity: 0 }
          ], { duration: dur, delay: delay, easing: "ease-out", fill: "forwards" });
          anim.onfinish = function() { el.remove(); };
        } else {
          el.remove();
        }
      })(i);
    }
  }

  /* ==========================================================================
     RENDER GALERI FOTO
     ========================================================================== */

  function renderGallery() {
    if (!photoListEl) return;
    var frag = document.createDocumentFragment();
    var list = Array.isArray(CONFIG.photos) ? CONFIG.photos : [];

    list.forEach(function(item, index) {
      var card = document.createElement("figure");
      var isOdd = (index + 1) % 2 !== 0;
      card.className = "photo-card " + (isOdd ? "photo-card--odd" : "photo-card--even");

      var frame = document.createElement("div");
      frame.className = "photo-frame";

      var img = document.createElement("img");
      img.className = "photo-img";
      img.src = item.src;
      img.alt = item.caption || ("Foto kenangan " + (index + 1));
      img.loading = "lazy";
      img.decoding = "async";
      img.width  = item.width  || 600;
      img.height = item.height || 800;

      img.addEventListener("error", function() {
        if (img.dataset.fb) return;
        img.dataset.fb = "1";
        img.src = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800">' +
          '<rect width="600" height="800" fill="#ffe5ec"/>' +
          '<text x="300" y="390" text-anchor="middle" fill="#b84a6e" font-family="sans-serif" font-size="28">Foto ' + (index + 1) + '</text>' +
          '</svg>'
        );
      });

      var caption = document.createElement("figcaption");
      caption.className = "photo-caption";
      caption.textContent = item.caption || "";

      frame.appendChild(img);
      card.appendChild(frame);
      card.appendChild(caption);
      frag.appendChild(card);
    });

    photoListEl.appendChild(frag);
  }

  /* ==========================================================================
     RENDER SURAT UCAPAN
     ========================================================================== */

  function renderLetter() {
    if (!letterBody) return;
    var paragraphs = String(CONFIG.message || "").split(/\n{2,}/).map(function(p){ return p.trim(); }).filter(Boolean);
    var frag = document.createDocumentFragment();

    paragraphs.forEach(function(text, index) {
      var p = document.createElement("p");
      p.className = "letter-line";
      p.textContent = text;
      if (!prefersReducedMotion) {
        p.style.transitionDelay = (0.25 + index * 0.45) + "s";
      }
      frag.appendChild(p);
    });

    letterBody.appendChild(frag);
    if (letterSignature) {
      letterSignature.textContent = CONFIG.signature || "";
      if (!prefersReducedMotion) {
        letterSignature.style.transitionDelay = (0.35 + paragraphs.length * 0.45) + "s";
      }
    }
  }

  /* ==========================================================================
     ANIMASI ANGKA UMUR
     ========================================================================== */

  function runAgeAnimation(targetAge) {
    if (!ageBadge || !ageNumberEl) return;
    ageBadge.classList.add("is-active");
    if (ageInlineEl) ageInlineEl.textContent = String(targetAge);

    if (prefersReducedMotion || targetAge <= 0) {
      ageNumberEl.textContent = String(targetAge);
      if (greetingEl)   greetingEl.classList.add("is-visible");
      if (heroSubtextEl) heroSubtextEl.classList.add("is-visible");
      if (scrollHintEl) scrollHintEl.classList.add("is-visible");
      return;
    }

    var duration  = Math.min(1800, Math.max(900, targetAge * 65));
    var startTime = performance.now();

    function step(now) {
      var elapsed  = now - startTime;
      var progress = Math.min(1, elapsed / duration);
      var eased    = 1 - Math.pow(1 - progress, 3);
      ageNumberEl.textContent = String(Math.round(eased * targetAge));
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        ageNumberEl.textContent = String(targetAge);
        if (greetingEl)   greetingEl.classList.add("is-visible");
        if (heroSubtextEl) heroSubtextEl.classList.add("is-visible");
        if (scrollHintEl) scrollHintEl.classList.add("is-visible");
        spawnParticles(12, "hearts");
      }
    }
    requestAnimationFrame(step);
  }

  /* ==========================================================================
     INTERSECTION OBSERVER — foto & surat muncul saat scroll
     ========================================================================== */

  function setupObservers() {
    if (!photoListEl) return;
    var cards = photoListEl.querySelectorAll(".photo-card");

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      cards.forEach(function(c) { c.classList.add("is-visible"); });
      if (letterCard) letterCard.classList.add("is-visible");
      return;
    }

    var observer = new IntersectionObserver(function(entries, obs) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -36px 0px" });

    cards.forEach(function(c) { observer.observe(c); });
    if (letterCard) observer.observe(letterCard);
  }

  /* ==========================================================================
     ANIMASI SENTUH FOTO (wiggle + hati keluar)
     ========================================================================== */

  function setupPhotoTapAnimation() {
    if (!photoListEl) return;

    function triggerWiggle(el) {
      if (prefersReducedMotion) return;
      el.classList.remove("is-tapped");
      void el.offsetWidth; // reflow
      el.classList.add("is-tapped");

      var rect = el.getBoundingClientRect();
      spawnParticlesAt(5, rect.left + rect.width * 0.5, rect.top + rect.height * 0.3);
    }

    photoListEl.addEventListener("touchstart", function(e) {
      var card = e.target.closest ? e.target.closest(".photo-card") : null;
      if (card) triggerWiggle(card);
    }, { passive: true });

    photoListEl.addEventListener("click", function(e) {
      if (!("ontouchstart" in window)) {
        var card = e.target.closest ? e.target.closest(".photo-card") : null;
        if (card) triggerWiggle(card);
      }
    });

    photoListEl.addEventListener("animationend", function(e) {
      if (e.target.classList && e.target.classList.contains("photo-card")) {
        e.target.classList.remove("is-tapped");
      }
    });
  }


  /* ==========================================================================
     PESAN ERROR SANDI
     ========================================================================== */

  function showErrorMessage(msg) {
    if (!lockError) return;
    // Bersihkan isi lama
    while (lockError.firstChild) { lockError.removeChild(lockError.firstChild); }

    var icon = document.createElement("span");
    icon.className = "lock-error-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "\uD83D\uDE22";

    var text = document.createElement("span");
    text.textContent = msg;

    lockError.appendChild(icon);
    lockError.appendChild(text);
    lockError.classList.add("is-visible");
  }

  function hideErrorMessage() {
    if (!lockError) return;
    lockError.classList.remove("is-visible");
  }

  function showWrongPasswordFeedback() {
    showErrorMessage(CONFIG.wrongPasswordMessage);

    // Goyangkan input
    if (passwordInput) {
      passwordInput.classList.remove("is-error");
      void passwordInput.offsetWidth;
      passwordInput.classList.add("is-error");
      passwordInput.select();
    }

    // Goyangkan kartu
    if (!prefersReducedMotion && lockCard) {
      lockCard.classList.remove("is-shaking");
      void lockCard.offsetWidth;
      lockCard.classList.add("is-shaking");
    }
  }

  /* ==========================================================================
     BUKA HALAMAN (unlock)
     ========================================================================== */

  function unlockExperience() {
    if (isUnlocked) return;
    isUnlocked = true;

    var age = calculateAge(CONFIG.birthDate);
    if (recipientNameEl) recipientNameEl.textContent = CONFIG.name;
    if (heroSubtextEl)   heroSubtextEl.textContent   = CONFIG.heroSubtext;
    document.title = "Selamat Ulang Tahun, " + CONFIG.name + "!";

    hideErrorMessage();
    if (passwordInput) passwordInput.blur();

    // Animasi hadiah terbuka
    if (lockScreen) lockScreen.classList.add("is-opening");
    spawnParticles(28, "burst");

    var transitionDelay = prefersReducedMotion ? 50  : 650;
    var hideDelay       = prefersReducedMotion ? 80  : 1250;

    setTimeout(function() {
      if (lockScreen)   lockScreen.classList.add("is-leaving");
      if (mainContent)  {
        mainContent.classList.remove("is-hidden");
        mainContent.setAttribute("aria-hidden", "false");
      }
      body.classList.remove("is-locked");

      if (musicToggle) {
        musicToggle.classList.remove("is-hidden");
        updateMusicButtonUI();
      }

      requestAnimationFrame(function() {
        if (mainContent) mainContent.classList.add("is-revealed");
        runAgeAnimation(age);
      });
    }, transitionDelay);

    setTimeout(function() {
      if (lockScreen) lockScreen.classList.add("is-hidden");

      if (!prefersReducedMotion) {
        heartTimerId = setInterval(function() {
          if (window.scrollY < window.innerHeight * 0.8 && !document.hidden) {
            spawnParticles(4, "hearts");
          }
        }, 4200);
      }
    }, hideDelay);
  }

  /* ==========================================================================
     EVENT LISTENERS UTAMA
     ========================================================================== */

  // Form sandi
  if (lockForm) {
    lockForm.addEventListener("submit", function(e) {
      e.preventDefault();
      if (isUnlocked) return;

      var entered  = normalizePassword(passwordInput ? passwordInput.value : "");
      var expected = normalizePassword(CONFIG.password);

      if (entered && entered === expected) {
        startMusicFromGesture(); // wajib di dalam event klik
        unlockExperience();
      } else {
        showWrongPasswordFeedback();
      }
    });
  }

  // Hapus error & warna merah saat user mulai mengetik ulang
  if (passwordInput) {
    passwordInput.addEventListener("input", function() {
      hideErrorMessage();
      passwordInput.classList.remove("is-error");
    });
  }

  // Mute/unmute musik
  if (musicToggle) {
    musicToggle.addEventListener("click", function() {
      if (!audioAvailable || !audio) return;
      if (audio.paused) {
        audio.muted = false;
        audio.play().then(updateMusicButtonUI).catch(updateMusicButtonUI);
      } else {
        audio.muted = !audio.muted;
        updateMusicButtonUI();
      }
    });
  }

  // Bersihkan timer saat halaman ditutup
  window.addEventListener("pagehide", function() {
    if (heartTimerId) clearInterval(heartTimerId);
  });

  /* ==========================================================================
     BOOTSTRAP — jalankan semua setup
     ========================================================================== */

  if (lockTitle)    lockTitle.textContent    = CONFIG.lockTitle;
  if (lockSubtitle) lockSubtitle.textContent = CONFIG.lockSubtitle;

  setupAudio();
  setupGiftMedia();
  renderGallery();
  renderLetter();
  setupObservers();
  setupPhotoTapAnimation();
  setupReplySystem();

})();
