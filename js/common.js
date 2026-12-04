/* ==========================================================================
   共用互動腳本 (common.js)
   零 jQuery 依賴：背景音樂、回頂部、手機漢堡選單、側邊攤位抽屜、輪播與燈箱
   ========================================================================== */

(function () {
    "use strict";

    // 1. 背景音樂開關
    function initAudioToggle() {
        var btn = document.getElementById("audioToggle");
        var audio = document.getElementById("bgMusic");
        var icon = document.getElementById("musicBtnImg");
        if (!btn || !audio || !icon) return;

        btn.addEventListener("click", function () {
            if (audio.paused) {
                var playPromise = audio.play();
                if (playPromise && typeof playPromise.catch === "function") {
                    playPromise.catch(function () {});
                }
                icon.src = "images/聲音按鈕-02.webp";
                btn.setAttribute("aria-label", "關閉背景音樂");
            } else {
                audio.pause();
                icon.src = "images/聲音按鈕-01.webp";
                btn.setAttribute("aria-label", "開啟背景音樂");
            }
        });
    }

    // 2. 回到頂部按鈕
    function initGoTop() {
        var btn = document.getElementById("goTopBtn");
        if (!btn) return;

        function updateVisibility() {
            if (window.scrollY > 240) {
                btn.classList.remove("go-top-hidden");
            } else {
                btn.classList.add("go-top-hidden");
            }
        }

        window.addEventListener("scroll", updateVisibility, { passive: true });
        updateVisibility();

        btn.addEventListener("click", function (e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    // 3. 手機版漢堡選單
    function initMobileNav() {
        var toggle = document.getElementById("navToggle");
        var drawer = document.getElementById("mobileNavDrawer");
        if (!toggle || !drawer) return;

        function closeNav() {
            toggle.classList.remove("is-open");
            drawer.classList.remove("is-open");
            toggle.setAttribute("aria-expanded", "false");
        }

        toggle.addEventListener("click", function () {
            var isOpen = drawer.classList.toggle("is-open");
            toggle.classList.toggle("is-open", isOpen);
            toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });

        drawer.addEventListener("click", function (e) {
            if (e.target === drawer) closeNav();
        });

        drawer.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", closeNav);
        });
    }

    // 4. 右側滑出式攤位索引（支援點擊切換 + 選取後自動收合）
    function initBoothDrawer() {
        var drawer = document.getElementById("boothDrawer");
        var toggle = document.getElementById("boothDrawerToggle");
        if (!drawer || !toggle) return;

        toggle.addEventListener("click", function (e) {
            e.stopPropagation();
            drawer.classList.toggle("is-open");
        });

        drawer.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                drawer.classList.remove("is-open");
            });
        });

        document.addEventListener("click", function (e) {
            if (!drawer.contains(e.target)) {
                drawer.classList.remove("is-open");
            }
        });
    }

    // 5. 響應式輪播元件 (.rwd-slider)
    function initSliders() {
        var sliders = document.querySelectorAll(".rwd-slider");
        if (!sliders.length) return;

        sliders.forEach(function (slider) {
            var track = slider.querySelector(".rwd-slider-track");
            var slides = slider.querySelectorAll(".rwd-slider-slide");
            if (!track || slides.length === 0) return;

            var index = 0;
            var total = slides.length;
            var delay = parseInt(slider.getAttribute("data-delay"), 10) || 6000;
            var timer = null;

            // 建立箭頭按鈕
            var prevBtn = document.createElement("button");
            prevBtn.type = "button";
            prevBtn.className = "rwd-slider-btn rwd-slider-prev";
            prevBtn.setAttribute("aria-label", "上一張");
            prevBtn.innerHTML = "&#10094;";

            var nextBtn = document.createElement("button");
            nextBtn.type = "button";
            nextBtn.className = "rwd-slider-btn rwd-slider-next";
            nextBtn.setAttribute("aria-label", "下一張");
            nextBtn.innerHTML = "&#10095;";

            // 建立圓點
            var dotsWrap = document.createElement("div");
            dotsWrap.className = "rwd-slider-dots";
            var dots = [];
            for (var i = 0; i < total; i++) {
                (function (dotIdx) {
                    var dot = document.createElement("button");
                    dot.type = "button";
                    dot.className = "rwd-slider-dot" + (dotIdx === 0 ? " is-active" : "");
                    dot.setAttribute("aria-label", "第 " + (dotIdx + 1) + " 張");
                    dot.addEventListener("click", function () {
                        goTo(dotIdx);
                        restartAuto();
                    });
                    dotsWrap.appendChild(dot);
                    dots.push(dot);
                })(i);
            }

            slider.appendChild(prevBtn);
            slider.appendChild(nextBtn);
            slider.appendChild(dotsWrap);

            function goTo(newIndex) {
                index = (newIndex + total) % total;
                track.style.transform = "translateX(-" + index * 100 + "%)";
                dots.forEach(function (d, idx) {
                    d.classList.toggle("is-active", idx === index);
                });
            }

            function startAuto() {
                if (timer) clearInterval(timer);
                timer = setInterval(function () {
                    goTo(index + 1);
                }, delay);
            }

            function restartAuto() {
                startAuto();
            }

            prevBtn.addEventListener("click", function () {
                goTo(index - 1);
                restartAuto();
            });

            nextBtn.addEventListener("click", function () {
                goTo(index + 1);
                restartAuto();
            });

            // 支援手機觸控左右滑動
            var startX = 0;
            var isSwiping = false;
            slider.addEventListener("touchstart", function (e) {
                if (e.touches.length !== 1) return;
                startX = e.touches[0].clientX;
                isSwiping = true;
            }, { passive: true });

            slider.addEventListener("touchend", function (e) {
                if (!isSwiping) return;
                isSwiping = false;
                var endX = e.changedTouches[0].clientX;
                var diff = endX - startX;
                if (Math.abs(diff) > 36) {
                    goTo(diff > 0 ? index - 1 : index + 1);
                    restartAuto();
                }
            }, { passive: true });

            // 點擊照片放大預覽
            slides.forEach(function (slide) {
                var img = slide.querySelector("img");
                if (!img) return;
                img.addEventListener("click", function () {
                    openImageModal(img.src, img.alt);
                });
            });

            startAuto();
        });
    }

    // 6. 共用媒體燈箱（YouTube 影片 & 照片放大）
    var modalEl = null;

    function ensureModal() {
        if (modalEl) return modalEl;
        modalEl = document.createElement("div");
        modalEl.className = "media-modal";
        modalEl.setAttribute("role", "dialog");
        modalEl.setAttribute("aria-modal", "true");
        modalEl.innerHTML =
            '<button type="button" class="media-modal-close" aria-label="關閉">&times;</button>' +
            '<div class="media-modal-content"></div>';
        document.body.appendChild(modalEl);

        function closeModal() {
            modalEl.classList.remove("is-open");
            modalEl.querySelector(".media-modal-content").innerHTML = "";
        }

        modalEl.querySelector(".media-modal-close").addEventListener("click", closeModal);
        modalEl.addEventListener("click", function (e) {
            if (e.target === modalEl) closeModal();
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && modalEl.classList.contains("is-open")) {
                closeModal();
            }
        });
        return modalEl;
    }

    function openVideoModal(videoId, title) {
        var modal = ensureModal();
        var content = modal.querySelector(".media-modal-content");
        content.innerHTML =
            '<div class="media-modal-box">' +
            '<iframe class="media-modal-video" ' +
            'src="https://www.youtube.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&playsinline=1" ' +
            'title="' + (title || "採訪影片") + '" ' +
            'referrerpolicy="strict-origin-when-cross-origin" ' +
            'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" ' +
            'allowfullscreen></iframe></div>';
        modal.classList.add("is-open");
    }

    function openImageModal(src, alt) {
        var modal = ensureModal();
        var content = modal.querySelector(".media-modal-content");
        content.innerHTML =
            '<div class="media-modal-img-box"><img src="' + src + '" alt="' + (alt || "攤位照片") + '"></div>';
        modal.classList.add("is-open");
    }

    function initVideoTriggers() {
        document.querySelectorAll("[data-youtube-id]").forEach(function (trigger) {
            trigger.addEventListener("click", function () {
                var id = trigger.getAttribute("data-youtube-id");
                var title = trigger.getAttribute("data-video-title") || "採訪影片";
                if (id) openVideoModal(id, title);
            });
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        initAudioToggle();
        initGoTop();
        initMobileNav();
        initBoothDrawer();
        initSliders();
        initVideoTriggers();
    });

    window.RWDApp = {
        openVideoModal: openVideoModal,
        openImageModal: openImageModal
    };
})();
