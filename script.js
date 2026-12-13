const STATUS_FLOW = [
    "Reported",
    "Received",
    "Under Review",
    "Possible Match",
    "Verification",
    "Ready to Claim",
    "Claimed",
    "Closed"
];

function isLettersOnly(str) {
    if (!str) return true;
    return /^[A-Za-zÑñ\s]+$/.test(str);
}

function isNumbersOnly(str) {
    if (!str) return true;
    return /^[0-9]+$/.test(str);
}

function typeLabel(report) {
    return report.type === "lost" ? "Lost" : "Found";
}

function typeBadge(report) {
    return `<span class="badge ${report.type}">${typeLabel(report)}</span>`;
}

function theftBadge(report) {
    return report.isTheft ? `<span class="badge theft">Theft / Suspected Theft</span>` : "";
}

function escapeHTML(str) {
    var amp = String.fromCharCode(38);
    var lt = String.fromCharCode(60);
    var gt = String.fromCharCode(62);
    return String(str)
        .split(amp).join(amp + "amp;")
        .split(lt).join(amp + "lt;")
        .split(gt).join(amp + "gt;")
        .split('"').join(amp + "quot;")
        .split("'").join(amp + "#39;");
}

let reports = loadReports();
let trackingCounter = loadTrackingCounter();

function loadReports() {
    try {
        const data = localStorage.getItem("clarofind_reports");
        if (data) return JSON.parse(data);
    } catch (e) {}
    return seedData();
}

function saveReports() {
    localStorage.setItem("clarofind_reports", JSON.stringify(reports));
}

function loadTrackingCounter() {
    try {
        const val = parseInt(localStorage.getItem("clarofind_counter"), 10);
        if (!isNaN(val) && val > 0) return val;
    } catch (e) {}
    return reports.length;
}

function saveTrackingCounter() {
    localStorage.setItem("clarofind_counter", String(trackingCounter));
}

function seedData() {
    const year = new Date().getFullYear();
    return [
        {
            tracking: `CF-${year}-000001`,
            type: "lost",
            name: "Juan Dela Cruz",
            grade: "Grade 12 - ICT",
            sid: "20240001",
            category: "Bags",
            itemName: "Black Wallet",
            color: "Black",
            brand: "Herschel",
            location: "Library",
            osaCompanion: "OSA + Class Adviser",
            isTheft: false,
            date: "2026-07-18",
            description: "Black leather wallet with ID card and some cash inside.",
            secret: "WAL2026",
            status: "Under Review",
            turnedOver: "OSA / Admin Office",
            photo: ""
        },
        {
            tracking: `CF-${year}-000002`,
            type: "found",
            name: "Maria Santos",
            grade: "Grade 12 - ICT",
            sid: "20240002",
            category: "Electronics",
            itemName: "iPhone 13",
            color: "Blue",
            brand: "Apple",
            location: "Computer Lab",
            osaCompanion: "OSA + Ms. Dela Cruz",
            isTheft: false,
            date: "2026-07-20",
            description: "Blue iPhone 13 with a clear case. Found on a desk in the computer lab.",
            secret: "FND13AB",
            status: "Ready to Claim",
            turnedOver: "OSA + Ms. Dela Cruz",
            photo: ""
        },
        {
            tracking: `CF-${year}-000003`,
            type: "lost",
            name: "Ana Reyes",
            grade: "Grade 12 - ICT 1B",
            sid: "20240003",
            category: "Clothing",
            itemName: "PE Uniform",
            color: "White",
            brand: "",
            location: "Canteen / Cafeteria",
            osaCompanion: "OSA + Guard on Duty",
            isTheft: false,
            date: "2026-07-19",
            description: "White and green PE uniform with name tag 'A. Reyes'.",
            secret: "PEU2026",
            status: "Claimed",
            turnedOver: "OSA",
            photo: ""
        },
        {
            tracking: `CF-${year}-000004`,
            type: "found",
            name: "Pedro Garcia",
            grade: "Grade 11 - ICT 2A",
            sid: "20240004",
            category: "School Supplies",
            itemName: "Scientific Calculator",
            color: "Black",
            brand: "Casio",
            location: "Library",
            osaCompanion: "OSA + Librarian",
            isTheft: false,
            date: "2026-07-21",
            description: "Casio fx-991EX calculator found near the library study area.",
            secret: "CALC991",
            status: "Verification",
            turnedOver: "OSA + Guard on Duty",
            photo: ""
        }
    ];
}

function goPage(page) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById("page-" + page).classList.add("active");
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelector(`.nav-btn[data-page="${page}"]`).classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (page === "home") renderHome();
    if (page === "browse") renderBrowse();
    if (page === "claim") renderClaimList();
    if (page === "admin") renderAdmin();
}

document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => goPage(btn.dataset.page));
});

function toggleSpecify(prefix) {
    const selectEl = document.getElementById(`${prefix}-category`);
    const specifyEl = document.getElementById(`${prefix}-category-specify`);
    if (!selectEl || !specifyEl) return;
    if (selectEl.value === "Others") {
        specifyEl.classList.remove("hidden");
        specifyEl.required = true;
    } else {
        specifyEl.classList.add("hidden");
        specifyEl.required = false;
        specifyEl.value = "";
    }
}

function resolveCategory(prefix) {
    const catVal = document.getElementById(`${prefix}-category`).value;
    const specifyEl = document.getElementById(`${prefix}-category-specify`);
    if (catVal === "Others" && specifyEl && specifyEl.value.trim()) {
        return specifyEl.value.trim();
    }
    return catVal;
}

function generateTracking() {
    const year = new Date().getFullYear();
    trackingCounter += 1;
    saveTrackingCounter();
    const num = String(trackingCounter).padStart(6, "0");
    return `CF-${year}-${num}`;
}

function generateSecretCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

function validateFileSize(fileInput) {
    const maxMB = parseFloat(fileInput.dataset.maxMb) || 50;
    if (fileInput.files && fileInput.files[0]) {
        const fileSizeMB = fileInput.files[0].size / (1024 * 1024);
        if (fileSizeMB > maxMB) {
            alert(`❌ File size exceeds ${maxMB}MB limit. Please choose a smaller image.`);
            fileInput.value = "";
            return false;
        }
    }
    return true;
}

// Lost Form Submission
document.getElementById("lost-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const nameVal = document.getElementById("lost-name").value.trim();
    const sidVal = document.getElementById("lost-sid").value.trim();
    const contactVal = document.getElementById("lost-contact").value.trim();
    const photoInput = document.getElementById("lost-photo");

    if (!isLettersOnly(nameVal)) {
        alert("❌ Error: Student Name must contain letters only.");
        return;
    }
    if (!isNumbersOnly(sidVal)) {
        alert("❌ Error: LRN must contain numbers only.");
        return;
    }
    if (!isNumbersOnly(contactVal)) {
        alert("❌ Error: Contact Number must contain numbers only.");
        return;
    }
    if (!validateFileSize(photoInput)) return;

    const tracking = generateTracking();
    const autoSecret = generateSecretCode();
    const resolvedCategory = resolveCategory("lost");

    const report = {
        tracking: tracking,
        type: "lost",
        name: nameVal,
        grade: document.getElementById("lost-grade").value.trim(),
        sid: sidVal,
        email: document.getElementById("lost-email").value.trim(),
        contact: contactVal,
        category: resolvedCategory,
        itemName: document.getElementById("lost-item-name").value.trim(),
        color: document.getElementById("lost-color") ? document.getElementById("lost-color").value.trim() : "",
        brand: document.getElementById("lost-brand") ? document.getElementById("lost-brand").value.trim() : "",
        location: document.getElementById("lost-location").value,
        osaCompanion: document.getElementById("lost-osa-companion").value.trim(),
        isTheft: document.getElementById("lost-theft").checked,
        date: document.getElementById("lost-date").value,
        description: document.getElementById("lost-desc").value.trim(),
        secret: autoSecret,
        status: "Reported",
        turnedOver: "OSA / Admin Office",
        photo: ""
    };

    const photoFile = photoInput.files[0];
    if (photoFile) {
        const reader = new FileReader();
        reader.onload = e2 => {
            report.photo = e2.target.result;
            reports.unshift(report);
            saveReports();
            showSuccess(report);
        };
        reader.readAsDataURL(photoFile);
    } else {
        reports.unshift(report);
        saveReports();
        showSuccess(report);
    }

    this.reset();
    toggleSpecify("lost");
});

// Found Form Submission
document.getElementById("found-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const nameVal = document.getElementById("found-name").value.trim();
    const sidVal = document.getElementById("found-sid").value.trim();
    const photoInput = document.getElementById("found-photo");

    if (!isLettersOnly(nameVal)) {
        alert("❌ Error: Finder Name must contain letters only.");
        return;
    }
    if (!isNumbersOnly(sidVal)) {
        alert("❌ Error: LRN must contain numbers only.");
        return;
    }
    if (!validateFileSize(photoInput)) return;

    const tracking = generateTracking();
    const autoSecret = generateSecretCode();
    const resolvedCategory = resolveCategory("found");
    const turnoverVal = document.getElementById("found-turnover").value.trim();

    const report = {
        tracking: tracking,
        type: "found",
        name: nameVal,
        grade: document.getElementById("found-grade").value.trim(),
        sid: sidVal,
        category: resolvedCategory,
        itemName: document.getElementById("found-item-name").value.trim(),
        color: "",
        brand: "",
        location: document.getElementById("found-location").value,
        osaCompanion: turnoverVal,
        isTheft: document.getElementById("found-theft").checked,
        date: document.getElementById("found-date").value,
        description: document.getElementById("found-desc").value.trim(),
        secret: autoSecret,
        status: "Reported",
        turnedOver: turnoverVal,
        photo: ""
    };

    const photoFile = photoInput.files[0];
    if (photoFile) {
        const reader = new FileReader();
        reader.onload = e2 => {
            report.photo = e2.target.result;
            reports.unshift(report);
            saveReports();
            showSuccess(report);
        };
        reader.readAsDataURL(photoFile);
    } else {
        reports.unshift(report);
        saveReports();
        showSuccess(report);
    }

    this.reset();
    toggleSpecify("found");
});

function showSuccess(report) {
    document.getElementById("success-details").innerHTML = `
        <p><strong>Tracking Number:</strong> <span class="badge Received">${escapeHTML(report.tracking)}</span></p>
        <p><strong>Item Name:</strong> ${escapeHTML(report.itemName)}</p>
        <p><strong>OSA & Companion:</strong> ${escapeHTML(report.osaCompanion || "-")}</p>
        ${report.isTheft ? `<p><span class="badge theft">Possibility of Theft / Stolen</span></p>` : ""}
        <p style="background:#e6f7ec; padding:10px; border-radius:6px; margin:10px 0; color:#2e9e5b;">
            🔑 <strong>Auto-Generated Secret Code (Case-Sensitive):</strong> <br>
            <span style="font-size:18px; font-weight:bold;">${escapeHTML(report.secret)}</span><br>
            <small>Save this exact code! It is case-sensitive and needed when claiming or deleting your report.</small>
        </p>
        <p><strong>Status:</strong> ${escapeHTML(report.status)}</p>
    `;
    document.getElementById("success-modal").classList.remove("hidden");
}

function closeSuccessModal() {
    document.getElementById("success-modal").classList.add("hidden");
    goPage("home");
}

function renderHome() {
    const lost = reports.filter(r => r.type === "lost").length;
    const found = reports.filter(r => r.type === "found").length;
    const claimed = reports.filter(r => r.status === "Claimed" || r.status === "Closed").length;
    const pending = reports.filter(r => r.status !== "Claimed" && r.status !== "Closed").length;
    document.getElementById("stat-lost").textContent = lost;
    document.getElementById("stat-found").textContent = found;
    document.getElementById("stat-claimed").textContent = claimed;
    document.getElementById("stat-pending").textContent = pending;

    const latestEl = document.getElementById("latest-reports");
    const latest = reports.slice(0, 5);
    if (latest.length === 0) {
        latestEl.innerHTML = "<p>No reports yet.</p>";
        return;
    }
    latestEl.innerHTML = latest.map(r => `
        <div class="report-item">
            <div>
                <span class="rep-name">${escapeHTML(r.itemName)}</span>
                ${typeBadge(r)}
                ${theftBadge(r)}
            </div>
            <span class="badge ${r.status.replace(/\s/g, '')}">${escapeHTML(r.status)}</span>
        </div>
    `).join("");
}

function searchFromHome() {
    const q = document.getElementById("home-search").value.toLowerCase();
    goPage("browse");
    document.getElementById("browse-search").value = q;
    renderBrowse();
}

function renderBrowse() {
    const q = document.getElementById("browse-search").value.toLowerCase();
    const cat = document.getElementById("browse-category").value;
    const status = document.getElementById("browse-status").value;
    const type = document.getElementById("browse-type").value;

    const filtered = reports.filter(r => {
        const matchQ = !q || (r.itemName + " " + r.category + " " + r.location + " " + r.description).toLowerCase().includes(q);
        const matchCat = cat === "all" || r.category === cat;
        const matchStatus = status === "all" || r.status === status;
        const matchType = type === "all" || r.type === type;
        return matchQ && matchCat && matchStatus && matchType;
    });

    const knownCategories = ["Electronics", "School Supplies", "Personal Belongings", "Paper", "IDs", "Bags", "Clothing", "Others"];
    const extraCategories = filtered
        .map(r => r.category)
        .filter(c => c && !knownCategories.includes(c));
    const categories = [...knownCategories, ...new Set(extraCategories)];

    const icons = {
        "Electronics": "📱",
        "School Supplies": "📚",
        "Personal Belongings": "👜",
        "Paper": "📄",
        "IDs": "🪪",
        "Bags": "🎒",
        "Clothing": "👕",
        "Others": "📦"
    };

    const container = document.getElementById("category-groups");
    container.innerHTML = "";

    categories.forEach(c => {
        const items = filtered.filter(r => r.category === c);
        if (items.length === 0) return;
        const icon = icons[c] || "📦";
        const group = document.createElement("div");
        group.className = "category-group";
        group.innerHTML = `<h3>${icon} ${escapeHTML(c)} (${items.length})</h3>`;
        const grid = document.createElement("div");
        grid.className = "items-grid";
        items.forEach(r => {
            const card = document.createElement("div");
            card.className = "item-card";
            card.innerHTML = `
                <div class="item-icon">${icon}</div>
                <h4>${escapeHTML(r.itemName)}</h4>
                ${typeBadge(r)}
                <span class="badge ${r.status.replace(/\s/g, '')}">${escapeHTML(r.status)}</span>
                ${theftBadge(r)}
                <div class="item-meta">📍 ${escapeHTML(r.location)} | ${escapeHTML(r.date)}</div>
                <div class="item-meta">${typeLabel(r)}${r.brand ? " | " + escapeHTML(r.brand) : ""}${r.color ? " | " + escapeHTML(r.color) : ""}</div>
                ${r.osaCompanion ? `<div class="item-meta">👤 OSA: ${escapeHTML(r.osaCompanion)}</div>` : ""}
                <div class="item-desc">${escapeHTML(r.description)}</div>
                <small style="color:#888;">Ref: ${escapeHTML(r.tracking)}</small>
            `;
            grid.appendChild(card);
        });
        group.appendChild(grid);
        container.appendChild(group);
    });

    if (filtered.length === 0) {
        container.innerHTML = `<div class="panel"><p>No items match your filters.</p></div>`;
    }
}

// Case-sensitive tracking lookup with clear error when not existing
function trackReport() {
    const input = document.getElementById("track-input").value.trim();
    const resultEl = document.getElementById("track-result");
    if (!input) {
        resultEl.innerHTML = "<p class='error'>Error: Please enter a tracking number.</p>";
        return;
    }
    const report = reports.find(r => r.tracking === input);
    if (!report) {
        resultEl.innerHTML = `<p class="error">Error: Tracking number <strong>${escapeHTML(input)}</strong> does not exist or may have been deleted (tracking numbers are case-sensitive).</p>`;
        return;
    }
    const currentIdx = STATUS_FLOW.indexOf(report.status);
    const flowList = STATUS_FLOW.map((s, i) => {
        let cls = "";
        if (i < currentIdx) cls = "done";
        if (i === currentIdx) cls = "current";
        const mark = i < currentIdx ? "✔" : (i === currentIdx ? "⏳" : "•");
        return `<li class="${cls}"><span class="mark">${mark}</span> ${s}</li>`;
    }).join("");

    resultEl.innerHTML = `
        <div class="track-result-card">
            <h3>📈 ${escapeHTML(report.itemName)}</h3>
            <p><strong>Tracking:</strong> ${escapeHTML(report.tracking)}</p>
            <p><strong>Type:</strong> ${typeBadge(report)} ${theftBadge(report)}</p>
            <p><strong>Category:</strong> ${escapeHTML(report.category)}</p>
            <p><strong>Location:</strong> ${escapeHTML(report.location)}</p>
            <p><strong>OSA & Companion:</strong> ${escapeHTML(report.osaCompanion || "-")}</p>
            <p><strong>Date:</strong> ${escapeHTML(report.date)}</p>
            <p><strong>Current Status:</strong> <span class="badge ${report.status.replace(/\s/g, '')}">${escapeHTML(report.status)}</span></p>
            <ul class="status-flow">${flowList}</ul>
        </div>
    `;
}

// Delete report using case-sensitive Secret Code once claimed/retrieved
function deleteReportWithSecretCode() {
    const trackingInput = document.getElementById("delete-tracking-id").value.trim();
    const secretInput = document.getElementById("delete-secret-code").value.trim();
    const errEl = document.getElementById("delete-report-error");

    errEl.classList.add("hidden");
    errEl.textContent = "";

    if (!trackingInput || !secretInput) {
        errEl.textContent = "Error: Please enter both Tracking Number and Secret Code.";
        errEl.classList.remove("hidden");
        return;
    }

    const report = reports.find(r => r.tracking === trackingInput);
    if (!report) {
        errEl.textContent = `Error: Report with tracking number "${trackingInput}" does not exist (case-sensitive).`;
        errEl.classList.remove("hidden");
        return;
    }

    if (report.secret !== secretInput) {
        errEl.textContent = "Error: Secret Code does not match (Secret Code is case-sensitive).";
        errEl.classList.remove("hidden");
        return;
    }

    if (report.status !== "Claimed" && report.status !== "Closed") {
        errEl.textContent = "Error: This report can only be deleted once the item has been claimed/retrieved (Status: Claimed or Closed).";
        errEl.classList.remove("hidden");
        return;
    }

    reports = reports.filter(r => r.tracking !== trackingInput);
    saveReports();

    document.getElementById("delete-tracking-id").value = "";
    document.getElementById("delete-secret-code").value = "";
    alert("✅ Report has been permanently deleted using your Secret Code.");
    renderHome();
    renderBrowse();
    renderClaimList();
}

function renderClaimList() {
    const listEl = document.getElementById("claim-list");
    const claimable = reports.filter(r => r.status === "Ready to Claim");
    if (claimable.length === 0) {
        listEl.innerHTML = "<div class='panel'><p>No items are currently ready to claim.</p></div>";
        return;
    }
    listEl.innerHTML = claimable.map(r => `
        <div class="claim-card">
            <h4>${escapeHTML(r.itemName)}</h4>
            <p>📍 ${escapeHTML(r.location)} | ${escapeHTML(r.category)}</p>
            <p>Ref: ${escapeHTML(r.tracking)}</p>
            <button type="button" class="btn btn-primary" onclick="openClaimModal('${r.tracking}')">Verify & Claim</button>
        </div>
    `).join("");
}

let currentClaimTracking = null;

function openClaimModal(tracking) {
    const report = reports.find(r => r.tracking === tracking);
    if (!report) return;
    currentClaimTracking = tracking;
    document.getElementById("modal-item-name").textContent = report.itemName;
    document.getElementById("claim-secret").value = "";
    document.getElementById("claim-sid").value = "";
    document.getElementById("claim-error").classList.add("hidden");
    document.getElementById("claim-modal").classList.remove("hidden");
}

function closeClaimModal() {
    document.getElementById("claim-modal").classList.add("hidden");
}

function verifyClaim() {
    const report = reports.find(r => r.tracking === currentClaimTracking);
    const errEl = document.getElementById("claim-error");

    if (!report) {
        errEl.textContent = "Error: The selected item record does not exist.";
        errEl.classList.remove("hidden");
        return;
    }

    const enteredSecret = document.getElementById("claim-secret").value.trim();
    const sid = document.getElementById("claim-sid").value.trim();

    if (enteredSecret !== report.secret || sid !== report.sid) {
        errEl.textContent = "Error: Secret Code (case-sensitive) or LRN / Student ID does not match.";
        errEl.classList.remove("hidden");
        return;
    }

    report.status = "Claimed";
    saveReports();

    closeClaimModal();
    alert(`✅ Item marked as Claimed. You can now delete this report in Track Report using your Secret Code: ${report.secret}`);
    renderClaimList();
    renderHome();
}

document.getElementById("admin-login-form").addEventListener("submit", function(e) {
    e.preventDefault();
    const user = document.getElementById("admin-user").value;
    const pass = document.getElementById("admin-pass").value;
    if (user === "admin" && pass === "admin123") {
        document.getElementById("admin-dashboard").classList.remove("hidden");
        renderAdmin();
        alert("Welcome, Admin!");
    } else {
        alert("Error: Invalid credentials (case-sensitive).");
    }
});

function renderAdmin() {
    const el = document.getElementById("admin-reports");
    if (reports.length === 0) {
        el.innerHTML = "<p>No reports.</p>";
        return;
    }
    el.innerHTML = reports.map(r => `
        <div class="admin-item">
            <div class="admin-info">
                <strong>${escapeHTML(r.itemName)}</strong> (${escapeHTML(r.category)}) ${theftBadge(r)}<br>
                <small>${escapeHTML(r.tracking)} · ${r.type === "lost" ? "Lost" : "Found"} · ${escapeHTML(r.location)}</small><br>
                <small>Reporter: ${escapeHTML(r.name)} (${escapeHTML(r.grade)}) · OSA: ${escapeHTML(r.osaCompanion || "-")}</small>
            </div>
            <select onchange="updateStatus('${r.tracking}', this.value)">
                ${STATUS_FLOW.map(s => `<option value="${s}" ${s === r.status ? "selected" : ""}>${s}</option>`).join("")}
            </select>
        </div>
    `).join("");
}

function updateStatus(tracking, newStatus) {
    const report = reports.find(r => r.tracking === tracking);
    if (report) {
        report.status = newStatus;
        saveReports();
        alert(`Status updated to "${newStatus}" for ${report.itemName}.`);
        renderAdmin();
    }
}

function submitFeedback(event) {
    event.preventDefault();
    const panel = document.getElementById("feedback-panel");
    panel.classList.add("showing-thanks");
    document.getElementById("feedback-name").value = "";
    document.getElementById("feedback-email").value = "";
    document.getElementById("feedback-msg").value = "";
}

function openPrivacyModal() {
    document.getElementById("privacy-modal").classList.remove("hidden");
}

function closePrivacyModal() {
    document.getElementById("privacy-modal").classList.add("hidden");
}

renderHome();