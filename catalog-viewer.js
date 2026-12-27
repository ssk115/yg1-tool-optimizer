(() => {
    const REMOTE_BASE = "https://ssk115.github.io/yg1-tool-optimizer/catalog_pages";
    const CATALOGS = {
        "yg_end.pdf": { dir: "endmill", total: 736, offset: 0, label: "yg_end.pdf (엔드밀 종합)" },
        "TAP.pdf": { dir: "tap", total: 244, offset: 2, label: "TAP.pdf (탭 종합 2025)" }
    };

    const style = document.createElement("style");
    style.textContent = `
        .cv-backdrop {
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, 0.88);
            z-index: 9999;
            display: none;
            flex-direction: column;
            color: #fff;
            font-family: "Pretendard", "Malgun Gothic", "Segoe UI", sans-serif;
        }
        .cv-backdrop.open { display: flex; }
        .cv-bar {
            background: #111c33;
            padding: 10px 14px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            flex-wrap: wrap;
            border-bottom: 1px solid rgba(255,255,255,0.12);
        }
        .cv-title {
            font-size: 0.88rem;
            font-weight: 700;
            color: #f8fafc;
            white-space: nowrap;
        }
        .cv-controls {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
        }
        .cv-btn {
            border: 1px solid rgba(255,255,255,0.22);
            background: rgba(255,255,255,0.08);
            color: #fff;
            font-size: 0.82rem;
            font-weight: 700;
            padding: 6px 11px;
            border-radius: 7px;
            cursor: pointer;
            line-height: 1.2;
        }
        .cv-btn:hover { background: rgba(255,255,255,0.2); }
        .cv-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .cv-btn-close { background: #d9232e; border-color: #d9232e; }
        .cv-btn-close:hover { background: #b81b25; }
        .cv-page-input {
            width: 58px;
            padding: 5px 6px;
            border-radius: 6px;
            border: 1px solid rgba(255,255,255,0.28);
            background: #0f172a;
            color: #fff;
            text-align: center;
            font-size: 0.84rem;
            font-weight: 700;
        }
        .cv-body {
            flex: 1;
            overflow: auto;
            display: flex;
            align-items: flex-start;
            justify-content: center;
            padding: 14px;
            position: relative;
            -webkit-overflow-scrolling: touch;
        }
        .cv-img {
            max-width: 100%;
            height: auto;
            background: #fff;
            border-radius: 6px;
            box-shadow: 0 12px 36px rgba(0,0,0,0.45);
            transform-origin: top center;
            transition: width 0.15s ease;
        }
        .cv-status {
            position: absolute;
            top: 40%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(15, 23, 42, 0.92);
            border: 1px solid rgba(255,255,255,0.18);
            padding: 16px 22px;
            border-radius: 10px;
            font-size: 0.9rem;
            text-align: center;
            line-height: 1.5;
            max-width: 90%;
        }
        .cv-status.hidden { display: none; }
        .cv-foot {
            background: #111c33;
            padding: 6px 14px;
            font-size: 0.74rem;
            color: #cbd5e1;
            text-align: center;
            border-top: 1px solid rgba(255,255,255,0.1);
        }
    `;
    document.head.appendChild(style);

    const modal = document.createElement("div");
    modal.className = "cv-backdrop";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
        <div class="cv-bar">
            <div class="cv-title" id="cv-title">카탈로그 페이지</div>
            <div class="cv-controls">
                <button type="button" class="cv-btn" id="cv-prev" title="이전 페이지">‹ 이전</button>
                <input type="number" class="cv-page-input" id="cv-page-input" min="1" aria-label="페이지 번호">
                <span id="cv-total" style="font-size:0.8rem; color:#cbd5e1;">/ 736</span>
                <button type="button" class="cv-btn" id="cv-next" title="다음 페이지">다음 ›</button>
                <button type="button" class="cv-btn" id="cv-zoom-out" title="축소">−</button>
                <button type="button" class="cv-btn" id="cv-zoom-in" title="확대">+</button>
                <button type="button" class="cv-btn cv-btn-close" id="cv-close">닫기 ✕</button>
            </div>
        </div>
        <div class="cv-body" id="cv-body">
            <div class="cv-status" id="cv-status">페이지 불러오는 중...</div>
            <img class="cv-img" id="cv-img" alt="카탈로그 페이지 이미지">
        </div>
        <div class="cv-foot" id="cv-foot">모바일에서는 두 손가락 확대 또는 [+] / [−] 버튼을 사용하세요.</div>
    `;
    document.body.appendChild(modal);

    const elTitle = modal.querySelector("#cv-title");
    const elPrev = modal.querySelector("#cv-prev");
    const elNext = modal.querySelector("#cv-next");
    const elInput = modal.querySelector("#cv-page-input");
    const elTotal = modal.querySelector("#cv-total");
    const elImg = modal.querySelector("#cv-img");
    const elStatus = modal.querySelector("#cv-status");
    const elBody = modal.querySelector("#cv-body");
    const elFoot = modal.querySelector("#cv-foot");

    let currentPdf = "yg_end.pdf";
    let currentPage = 1;
    let zoomPct = 100;

    function getBaseUrl() {
        if (location.hostname.endsWith("github.io")) {
            return "./catalog_pages";
        }
        return REMOTE_BASE;
    }

    function pageUrl(pdfName, pdfPage) {
        const meta = CATALOGS[pdfName];
        const padded = String(pdfPage).padStart(3, "0");
        return `${getBaseUrl()}/${meta.dir}/p${padded}.webp`;
    }

    function applyZoom() {
        if (zoomPct <= 100) {
            elImg.style.width = "";
            elImg.style.maxWidth = "100%";
        } else {
            elImg.style.maxWidth = "none";
            elImg.style.width = `${zoomPct}%`;
        }
    }

    function showPage(pdfName, pdfPage) {
        const meta = CATALOGS[pdfName];
        if (!meta) return;
        currentPdf = pdfName;
        currentPage = Math.max(1, Math.min(meta.total, Number(pdfPage) || 1));

        const printed = currentPage - meta.offset;
        elTitle.textContent = meta.offset > 0
            ? `${meta.label} · p.${printed} (PDF ${currentPage})`
            : `${meta.label} · p.${currentPage}`;
        elInput.max = String(meta.total);
        elInput.value = String(currentPage);
        elTotal.textContent = `/ ${meta.total}`;
        elPrev.disabled = currentPage <= 1;
        elNext.disabled = currentPage >= meta.total;

        elStatus.textContent = "페이지 불러오는 중...";
        elStatus.classList.remove("hidden");
        elImg.style.visibility = "hidden";
        elBody.scrollTop = 0;
        elBody.scrollLeft = 0;

        const src = pageUrl(pdfName, currentPage);
        elImg.onload = () => {
            elStatus.classList.add("hidden");
            elImg.style.visibility = "visible";
            // Quietly preload neighbor pages
            if (currentPage < meta.total) new Image().src = pageUrl(pdfName, currentPage + 1);
            if (currentPage > 1) new Image().src = pageUrl(pdfName, currentPage - 1);
        };
        elImg.onerror = () => {
            elStatus.innerHTML = `카탈로그 페이지를 불러올 수 없습니다.<br><small>인터넷 연결을 확인한 뒤 다시 눌러주세요. (${pdfName} PDF ${currentPage}p)</small>`;
            elStatus.classList.remove("hidden");
            elImg.style.visibility = "hidden";
        };
        elImg.src = src;
        applyZoom();

        elFoot.textContent = `${meta.label} · 온라인 경량 뷰어 (1장씩 즉시 로드)`;
    }

    function openViewer(pdfName, pdfPage) {
        zoomPct = 100;
        modal.classList.add("open");
        document.body.style.overflow = "hidden";
        showPage(pdfName, pdfPage);
    }

    function closeViewer() {
        modal.classList.remove("open");
        document.body.style.overflow = "";
    }

    elPrev.addEventListener("click", () => showPage(currentPdf, currentPage - 1));
    elNext.addEventListener("click", () => showPage(currentPdf, currentPage + 1));
    elInput.addEventListener("change", () => showPage(currentPdf, Number(elInput.value)));
    modal.querySelector("#cv-zoom-in").addEventListener("click", () => { zoomPct = Math.min(250, zoomPct + 35); applyZoom(); });
    modal.querySelector("#cv-zoom-out").addEventListener("click", () => { zoomPct = Math.max(100, zoomPct - 35); applyZoom(); });
    modal.querySelector("#cv-close").addEventListener("click", closeViewer);
    modal.addEventListener("click", e => { if (e.target === modal) closeViewer(); });

    document.addEventListener("keydown", e => {
        if (!modal.classList.contains("open")) return;
        if (e.key === "Escape") closeViewer();
        if (e.key === "ArrowLeft") showPage(currentPdf, currentPage - 1);
        if (e.key === "ArrowRight") showPage(currentPdf, currentPage + 1);
    });

    // Intercept PDF page links on web / APK (keep native local PDF opening on PC file://)
    document.addEventListener("click", e => {
        const a = e.target.closest('a[href*="yg_end.pdf#page="], a[href*="TAP.pdf#page="]');
        if (!a) return;
        if (location.protocol === "file:") return;
        const href = a.getAttribute("href") || "";
        const m = href.match(/(yg_end\.pdf|TAP\.pdf)#page=(\d+)/);
        if (!m) return;
        e.preventDefault();
        e.stopPropagation();
        openViewer(m[1], Number(m[2]));
    }, true);
})();
