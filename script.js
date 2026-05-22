const firebaseConfig = {
  apiKey: "AIzaSyA-WISg8Bx64kGJP6FuO-YLbW-wmKdSM7w",
  authDomain: "visitor-management-syste-fc244.firebaseapp.com",
  projectId: "visitor-management-syste-fc244",
  storageBucket: "visitor-management-syste-fc244.firebasestorage.app",
  messagingSenderId: "1090076668716",
  appId: "1:1090076668716:web:4b03211db0716097a9b289"
};

firebase.initializeApp(firebaseConfig);

const db = firebase.firestore();
const auth = firebase.auth();

const loginPage = document.getElementById("loginPage");
const appLayout = document.getElementById("appLayout");
const loginBtn = document.getElementById("loginBtn");
const forgotPassword = document.getElementById("forgotPassword");
const togglePassword = document.getElementById("togglePassword");
const loginPassword = document.getElementById("loginPassword");
const loginError = document.getElementById("loginError");
const logoutBtn = document.getElementById("logoutBtn");

const camera = document.getElementById("camera");
const capturedPhoto = document.getElementById("capturedPhoto");
const snapshotCanvas = document.getElementById("snapshotCanvas");

const openCameraModal = document.getElementById("openCameraModal");
const cameraModal = document.getElementById("cameraModal");
const closeCameraModal = document.getElementById("closeCameraModal");

openCameraModal.addEventListener("click", async () => {

    cameraModal.style.display = "flex";

    capturedPhoto.src = "";

capturedPhoto.style.display = "none";

document.getElementById("usePhotoBtn").style.display = "none";

document.getElementById("resetPhotoBtn").style.display = "none";

    try {

        const stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: "user"
            },
            audio: false
        });

        camera.srcObject = stream;

        await camera.play();

        window.cameraStream = stream;

    } catch (error) {

        console.error("Camera Error:", error);

        alert("Unable to access camera");

    }

});

closeCameraModal.addEventListener("click", () => {

    cameraModal.style.display = "none";

    if (window.cameraStream) {

        window.cameraStream
        .getTracks()
        .forEach(track => track.stop());

    }

});
const captureBtn = document.getElementById("captureBtn");

let cameraStream = null;

loginBtn.addEventListener("click", () => {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    auth.signInWithEmailAndPassword(email, password)
        .then(() => {
            loginPage.style.display = "none";
            appLayout.style.display = "flex";
        })
        .catch((error) => {
            loginError.textContent = error.message;
        });
});

forgotPassword.addEventListener("click", () => {

    const email = document.getElementById("loginEmail").value;

    if (!email) {
        loginError.textContent = "Please enter your email first.";
        return;
    }

    auth.sendPasswordResetEmail(email)
        .then(() => {
            loginError.style.color = "#4ade80";
            loginError.textContent = "Password reset email sent successfully!";
        })
        .catch((error) => {
            loginError.style.color = "#ff6b6b";
            loginError.textContent = error.message;
        });
});

togglePassword.addEventListener("click", () => {

    const isPassword =
        loginPassword.getAttribute("type") === "password";

    loginPassword.setAttribute(
        "type",
        isPassword ? "text" : "password"
    );

    togglePassword.classList.toggle("fa-eye");
    togglePassword.classList.toggle("fa-eye-slash");
});

auth.onAuthStateChanged((user) => {
    if (user) {
        loginPage.style.display = "none";
        appLayout.style.display = "flex";
    } else {
        loginPage.style.display = "flex";
        appLayout.style.display = "none";
    }
});

logoutBtn.addEventListener("click", () => {
    auth.signOut()
        .then(() => {
            loginPage.style.display = "flex";
            appLayout.style.display = "none";
        })
        .catch((error) => {
            alert(error.message);
        });
});

const body = document.body;
const menuToggle = document.getElementById("menuToggle");
const overlay = document.getElementById("overlay");
const themeToggle = document.getElementById("themeToggle");
const navLinks = document.querySelectorAll(".nav-link");
const visitorForm = document.getElementById("visitorForm");
const visitorIdPreview = document.getElementById("visitorIdPreview");
const checkInPreview = document.getElementById("checkInPreview");
const formAlert = document.getElementById("formAlert");
const tableBody = document.getElementById("visitorTableBody");
const recordsSearch = document.getElementById("recordsSearch");
const statusFilter = document.getElementById("statusFilter");
const dateFilter = document.getElementById("dateFilter");
const recordsSummary = document.getElementById("recordsSummary");
const pageIndicator = document.getElementById("pageIndicator");
const prevPage = document.getElementById("prevPage");
const nextPage = document.getElementById("nextPage");
const visitorModal = document.getElementById("visitorModal");
const modalClose = document.getElementById("modalClose");
const modalEyebrow = document.getElementById("modalEyebrow");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const totalVisitorsCount = document.getElementById("totalVisitorsCount");
const checkedInCount = document.getElementById("checkedInCount");
const checkedOutCount = document.getElementById("checkedOutCount");
const pendingVisitorsCount = document.getElementById("pendingVisitorsCount");

const visitorsStorageKey = "vms-visitors";
const visitorCounterKey = "vms-visitor-counter";
const recordsPerPage = 5;
let currentVisitorId = "";
let currentCheckInIso = "";
let currentRecordsPage = 1;

const savedTheme = window.localStorage.getItem("vms-theme");

// Restore the user's last selected theme.
if (savedTheme === "dark") {
  body.classList.add("dark-mode");
  updateThemeLabel(true);
}

// Mobile sidebar controls.
menuToggle.addEventListener("click", () => {
  body.classList.toggle("sidebar-open");
});

overlay.addEventListener("click", () => {
  body.classList.remove("sidebar-open");
});

themeToggle.addEventListener("click", () => {
  const isDark = body.classList.toggle("dark-mode");
  window.localStorage.setItem("vms-theme", isDark ? "dark" : "light");
  updateThemeLabel(isDark);
});

// Keep the active navigation state in sync with selected sections.
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    body.classList.remove("sidebar-open");
  });
});

if (visitorForm) {
  initializeRegistrationMeta();

  visitorForm.addEventListener("submit", handleVisitorSubmit);

  visitorForm.addEventListener("reset", () => {
    setTimeout(() => {
      clearValidation();
      hideAlert();
      initializeRegistrationMeta();
    }, 0);
  });

  visitorForm.querySelectorAll("input, select, textarea").forEach((field) => {
    field.addEventListener("input", () => validateField(field));
    field.addEventListener("change", () => validateField(field));
  });
}

if (tableBody) {
  recordsSearch.addEventListener("input", resetRecordsView);
  statusFilter.addEventListener("change", resetRecordsView);
  dateFilter.addEventListener("change", resetRecordsView);

  prevPage.addEventListener("click", () => {
    currentRecordsPage -= 1;
    renderVisitorRecords();
  });

  nextPage.addEventListener("click", () => {
    currentRecordsPage += 1;
    renderVisitorRecords();
  });

  tableBody.addEventListener("click", handleTableAction);
}

if (visitorModal) {
  modalClose.addEventListener("click", closeModal);
  visitorModal.addEventListener("click", (event) => {
    if (event.target === visitorModal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && visitorModal.classList.contains("show")) {
      closeModal();
    }
  });

  window.addEventListener("afterprint", () => {
    body.classList.remove("printing-pass");
  });
}

migrateVisitorStorage();
updateDashboardCounts();
renderVisitorRecords();

function updateThemeLabel(isDark) {
  const icon = themeToggle.querySelector("i");
  const label = themeToggle.querySelector("span");

  icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  label.textContent = isDark ? "Light" : "Dark";
}

function initializeRegistrationMeta() {
  currentVisitorId = generateVisitorId();
  currentCheckInIso = new Date().toISOString();

  visitorIdPreview.textContent = currentVisitorId;
  checkInPreview.textContent = formatDateTime(currentCheckInIso);
}

async function handleVisitorSubmit(event) {
  event.preventDefault();
  hideAlert();

  const isValid = validateForm();

  if (!isValid) {
    showAlert("Please fix the highlighted fields before saving.", "error");
    return;
  }

  try {
    const photo = await getPhotoData();
    const visitor = buildVisitorPayload(photo);
    const visitors = getStoredVisitors();

    visitors.push(visitor);
    saveVisitors(visitors);
    await db.collection("visitors").add(visitor);
    window.localStorage.setItem(visitorCounterKey, String(getVisitorNumber(currentVisitorId)));

    visitorForm.reset();

    setTimeout(() => {
      clearValidation();
      initializeRegistrationMeta();
      updateDashboardCounts();
      updateReportsSection();
      renderDashboardCharts();
      resetRecordsView();
      showAlert(`Visitor saved successfully. Generated ID: ${visitor.visitorId}`, "success");
    }, 0);
  } catch (error) {
    showAlert(error.message, "error");
  }
}

function validateForm() {
  const fields = [...visitorForm.querySelectorAll("input, select, textarea")];

  return fields.map(validateField).every(Boolean);
}

function validateField(field) {
  const value = field.value.trim();
  const formGroup = field.closest(".form-group");
  const errorElement = formGroup?.querySelector(".error-message");
  let message = "";

  if (field.required && !value) {
    message = "This field is required.";
  } else if (field.id === "fullName" && value && value.length < 3) {
    message = "Enter at least 3 characters.";
  } else if (field.id === "mobileNumber" && value && !/^[6-9]\d{9}$/.test(value)) {
    message = "Enter a valid 10 digit mobile number.";
  } else if (field.id === "emailAddress" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = "Enter a valid email address.";
  } else if (field.id === "visitorPhoto" && field.files.length) {
    message = validatePhoto(field.files[0]);
  }

  formGroup?.classList.toggle("is-invalid", Boolean(message));

  if (errorElement) {
    errorElement.textContent = message;
  }

  return !message;
}

function validatePhoto(file) {
  const maxPhotoSize = 1024 * 1024;

  if (!file.type.startsWith("image/")) {
    return "Upload a valid image file.";
  }

  if (file.size > maxPhotoSize) {
    return "Keep the photo below 1 MB.";
  }

  return "";
}

function buildVisitorPayload(photo) {
  const formData = new FormData(visitorForm);

  return {
    visitorId: currentVisitorId,
    checkInTime: currentCheckInIso,
    checkInDisplay: formatDateTime(currentCheckInIso),
    checkOutTime: "",
    checkOutDisplay: "",
    visitDurationMinutes: null,
    visitDurationDisplay: "In progress",
    status: "Checked In",
    fullName: formData.get("fullName").trim(),
    mobileNumber: formData.get("mobileNumber").trim(),
    emailAddress: formData.get("emailAddress").trim(),
    companyName: formData.get("companyName").trim(),
    personToMeet: formData.get("personToMeet").trim(),
    department: formData.get("department").trim(),
    purposeOfVisit: formData.get("purposeOfVisit").trim(),
    idProofType: formData.get("idProofType"),
    idNumber: formData.get("idNumber").trim(),
    vehicleNumber: formData.get("vehicleNumber").trim(),
    remarks: formData.get("remarks").trim(),
    visitorPhoto: photo,
  };
}

function getPhotoData() {
  const photoInput = document.getElementById("visitorPhoto");
  const file = photoInput.files[0];

  if (!file) {
    return Promise.resolve(null);
  }

  const photoError = validatePhoto(file);

  if (photoError) {
    return Promise.reject(new Error(photoError));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      resolve({
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl: reader.result,
      });
    };

    reader.onerror = () => reject(new Error("Unable to read the selected photo."));
    reader.readAsDataURL(file);
  });
}

function renderVisitorRecords() {
  if (!tableBody) {
    return;
  }

  const filteredVisitors = getFilteredVisitors();
  const totalPages = Math.max(1, Math.ceil(filteredVisitors.length / recordsPerPage));
  currentRecordsPage = Math.min(Math.max(currentRecordsPage, 1), totalPages);

  const startIndex = (currentRecordsPage - 1) * recordsPerPage;
  const pageVisitors = filteredVisitors.slice(startIndex, startIndex + recordsPerPage);

  if (!pageVisitors.length) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="10" class="empty-table">No visitors match the selected filters.</td>
      </tr>
    `;
  } else {
    tableBody.innerHTML = pageVisitors.map(createVisitorRow).join("");
  }

  const visibleStart = filteredVisitors.length ? startIndex + 1 : 0;
  const visibleEnd = Math.min(startIndex + recordsPerPage, filteredVisitors.length);
  recordsSummary.textContent = `Showing ${visibleStart}-${visibleEnd} of ${filteredVisitors.length} visitors`;
  pageIndicator.textContent = `Page ${currentRecordsPage} of ${totalPages}`;
  prevPage.disabled = currentRecordsPage === 1;
  nextPage.disabled = currentRecordsPage === totalPages;
}

function createVisitorRow(visitor) {
  const status = visitor.status || "Checked In";
  const canCheckOut = status === "Checked In";

  return `
    <tr>
      <td>${escapeHtml(visitor.visitorId)}</td>
      <td class="visitor-name-cell">
        <strong>${escapeHtml(visitor.fullName)}</strong>
        <span>${escapeHtml(visitor.emailAddress || "No email")}</span>
      </td>
      <td>${escapeHtml(visitor.mobileNumber)}</td>
      <td>${escapeHtml(visitor.companyName)}</td>
      <td>${escapeHtml(visitor.personToMeet)}</td>
      <td>${escapeHtml(visitor.checkInDisplay || formatDateTime(visitor.checkInTime))}</td>
      <td>${escapeHtml(visitor.checkOutDisplay || "-")}</td>
      <td>${escapeHtml(visitor.visitDurationDisplay || getVisitDurationDisplay(visitor))}</td>
      <td>${createStatusBadge(status)}</td>
      <td>
        <div class="action-group">
          <button class="action-button" type="button" data-action="view" data-id="${escapeAttribute(visitor.visitorId)}">
            <i class="fa-solid fa-eye"></i>
            View
          </button>
          <button class="action-button" type="button" data-action="edit" data-id="${escapeAttribute(visitor.visitorId)}">
            <i class="fa-solid fa-pen"></i>
            Edit
          </button>
          <button class="action-button checkout" type="button" data-action="checkout" data-id="${escapeAttribute(visitor.visitorId)}" ${canCheckOut ? "" : "disabled"}>
            <i class="fa-solid fa-right-from-bracket"></i>
            Check-out
          </button>
          <button class="action-button pass" type="button" data-action="pass" data-id="${escapeAttribute(visitor.visitorId)}">
            <i class="fa-solid fa-qrcode"></i>
            Print Pass
          </button>
          <button class="action-button delete" type="button" data-action="delete" data-id="${escapeAttribute(visitor.visitorId)}">
            <i class="fa-solid fa-trash"></i>
            Delete
          </button>
        </div>
      </td>
    </tr>
  `;
}

function createStatusBadge(status) {
  const className = `status-${status.toLowerCase().replace(/\s+/g, "-")}`;

  return `<span class="status-badge ${className}">${escapeHtml(status)}</span>`;
}

function getFilteredVisitors() {
  const searchValue = recordsSearch.value.trim().toLowerCase();
  const statusValue = statusFilter.value;
  const dateValue = dateFilter.value;

  return getStoredVisitors()
    .filter((visitor) => {
      const searchableText = [
        visitor.visitorId,
        visitor.fullName,
        visitor.mobileNumber,
        visitor.companyName,
        visitor.personToMeet,
        visitor.emailAddress,
      ].join(" ").toLowerCase();
      const matchesSearch = !searchValue || searchableText.includes(searchValue);
      const matchesStatus = statusValue === "all" || visitor.status === statusValue;
      const matchesDate = !dateValue || getDateInputValue(visitor.checkInTime) === dateValue;

      return matchesSearch && matchesStatus && matchesDate;
    })
    .sort((first, second) => new Date(second.checkInTime) - new Date(first.checkInTime));
}

function resetRecordsView() {
  currentRecordsPage = 1;
  renderVisitorRecords();
}

function handleTableAction(event) {
  const button = event.target.closest("button[data-action]");

  if (!button) {
    return;
  }

  const visitorId = button.dataset.id;
  const action = button.dataset.action;

  if (action === "view") {
    openDetailsModal(visitorId);
  } else if (action === "edit") {
    openEditModal(visitorId);
  } else if (action === "checkout") {
    checkOutVisitor(visitorId);
  } else if (action === "pass") {
    openPassModal(visitorId);
  } else if (action === "delete") {
    deleteVisitor(visitorId);
  }
}

function openDetailsModal(visitorId) {
  const visitor = findVisitor(visitorId);

  if (!visitor) {
    return;
  }

  modalEyebrow.textContent = visitor.visitorId;
  modalTitle.textContent = "Visitor Profile";
  modalBody.innerHTML = `
    <div class="visitor-profile-modal">
      <section class="profile-hero">
        <div class="profile-photo-card">
          ${visitor.visitorPhoto?.dataUrl ? `
            <img src="${escapeAttribute(visitor.visitorPhoto.dataUrl)}" alt="${escapeAttribute(visitor.fullName)} photo">
          ` : `
            <div class="profile-initials" aria-label="Visitor initials">${escapeHtml(getInitials(visitor.fullName))}</div>
          `}
        </div>

        <div class="profile-summary">
          <div class="profile-title-row">
            <div>
              <span class="profile-id">${escapeHtml(visitor.visitorId)}</span>
              <h4>${escapeHtml(visitor.fullName)}</h4>
            </div>
            ${createStatusBadge(visitor.status || "Checked In")}
          </div>
          <div class="profile-summary-grid">
            ${createProfileMetric("Company", visitor.companyName)}
            ${createProfileMetric("Host", visitor.personToMeet)}
            ${createProfileMetric("Department", visitor.department)}
            ${createProfileMetric("Duration", visitor.visitDurationDisplay || getVisitDurationDisplay(visitor))}
          </div>
        </div>
      </section>

      <section class="detail-section">
        <div class="detail-section-heading">
          <i class="fa-solid fa-address-card"></i>
          <h4>Visitor Information</h4>
        </div>
        <div class="details-grid">
          ${createDetailItem("Full Name", visitor.fullName)}
          ${createDetailItem("Mobile", visitor.mobileNumber)}
          ${createDetailItem("Email", visitor.emailAddress)}
          ${createDetailItem("Company", visitor.companyName)}
          ${createDetailItem("Person To Meet", visitor.personToMeet)}
          ${createDetailItem("Department", visitor.department)}
          ${createDetailItem("Purpose of Visit", visitor.purposeOfVisit)}
          ${createDetailItem("Vehicle Number", visitor.vehicleNumber || "-")}
        </div>
      </section>

      <section class="detail-section">
        <div class="detail-section-heading">
          <i class="fa-solid fa-id-card"></i>
          <h4>Identity Details</h4>
        </div>
        <div class="details-grid">
          ${createDetailItem("ID Proof Type", visitor.idProofType)}
          ${createDetailItem("ID Number", visitor.idNumber)}
        </div>
      </section>

      <section class="detail-section">
        <div class="detail-section-heading">
          <i class="fa-solid fa-clock"></i>
          <h4>Check-in / Check-out</h4>
        </div>
        <div class="details-grid">
          ${createDetailItem("Check-in Time", visitor.checkInDisplay || formatDateTime(visitor.checkInTime))}
          ${createDetailItem("Check-out Time", visitor.checkOutDisplay || "-")}
          ${createDetailItem("Visit Duration", visitor.visitDurationDisplay || getVisitDurationDisplay(visitor))}
          ${createDetailItem("Status", visitor.status || "Checked In")}
        </div>
      </section>

      <section class="detail-section">
        <div class="detail-section-heading">
          <i class="fa-solid fa-note-sticky"></i>
          <h4>Remarks</h4>
        </div>
        ${createDetailItem("Notes", visitor.remarks || "-", true)}
      </section>
    </div>
  `;
  openModal();
}

function createProfileMetric(label, value) {
  return `
    <div class="profile-metric">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value || "-")}</strong>
    </div>
  `;
}

function createDetailItem(label, value, isFullWidth = false) {
  return `
    <div class="detail-item ${isFullWidth ? "full-field" : ""}">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value || "-")}</strong>
    </div>
  `;
}

function openPassModal(visitorId) {
  const visitor = findVisitor(visitorId);

  if (!visitor) {
    return;
  }

  modalEyebrow.textContent = visitor.visitorId;
  modalTitle.textContent = "Printable Visitor Pass";
  modalBody.innerHTML = `
    <div class="pass-preview-shell">
      <style>
        /* Ensure pass info rows (Person To Meet / Check-in Time) stay on one line */
        .pass-info dl > div{ display:flex; justify-content:space-between; gap:10px; align-items:center; }
        .pass-info dl dt{ margin:0; color:#6b7280; font-size:12px; white-space:nowrap; }
        .pass-info dl dd{ margin:0; font-weight:700; text-align:right; }
        /* ID row - single line and consistent font sizes */
        .pass-info .id-row{ display:flex; justify-content:space-between; gap:10px; align-items:center; }
        .pass-info .id-row span, .pass-info dl dt{ font-size:12px; color:#6b7280; }
        .pass-info .id-row strong, .pass-info dl dd{ font-size:12px; font-weight:700; }

        /* Header / logo styles */
        .pass-header{ padding:8px 12px; display:flex; align-items:center; justify-content:center; }
        .pass-logo{ display:flex; flex-direction:column; align-items:center; width:100%; }
        .company-logo{ width:36px; height:36px; object-fit:contain; display:block; flex:0 0 36px; margin-bottom:4px; }
        .company-meta{ display:flex; flex-direction:column; flex:1; text-align:center; margin:0 auto; }
        .company-name{ font-size:12px; font-weight:800; white-space:normal; line-height:1.05; overflow:visible; }
        .company-sub{ font-size:11px; color:rgba(255,255,255,0.95); display:block; text-align:center; margin-top:2px; }

        /* Name row: label left, name right, prevent wrap */
                .name-label{ font-size:12px; color:#6b7280; }
        .visitor-name{ font-size:12px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      </style>
      <article class="print-pass-card" id="printPassCard">
        <header class="pass-header">
          <div class="pass-logo">
            <img src="${escapeAttribute(settings.logo || '')}" alt="company logo" class="company-logo">
            <div class="company-meta">
              <strong class="company-name">${settings.companyName || 'SD GEOTESTING SOLUTIONS & CONSULTANTS PVT LTD.'}</strong>
              <small class="company-sub">Visitor Pass</small>
            </div>
          </div>
        </header>

        <section class="pass-body">
          <div class="pass-photo">
            <img 
    src="${escapeAttribute(visitor.visitorPhoto?.dataUrl || '')}" 
    alt="${escapeAttribute(visitor.fullName)} photo"
>
</div>
                      <div class="pass-info">
            <div class="id-row">
              <span>Visitor ID</span>
              <strong>${escapeHtml(visitor.visitorId)}</strong>
            </div>
            <h4 class="name-row"><span class="name-label">Name - </span><strong class="visitor-name">${escapeHtml(visitor.fullName)}</strong></h4>
            <dl>
              <div>
                <dt>Person To Meet</dt>
                <dd>${escapeHtml(visitor.personToMeet || "-")}</dd>
              </div>
              <div>
                <dt>Check-in Time</dt>
                <dd>${escapeHtml(visitor.checkInDisplay || formatDateTime(visitor.checkInTime))}</dd>
              </div>
            </dl>
          </div>
        </section>

        <footer class="pass-footer">
          <div>
            <span>Scan QR to verify</span>
            <strong>${escapeHtml(visitor.visitorId)}</strong>
          </div>
          <div class="pass-qr" id="passQrCode" data-qr="${escapeAttribute(visitor.visitorId)}"></div>
        </footer>
      </article>

      <div class="pass-modal-actions">
        <button class="secondary-button" type="button" data-modal-cancel>
          <i class="fa-solid fa-xmark"></i>
          Close
        </button>
        <button class="secondary-button" type="button" data-print-pass>
          <i class="fa-solid fa-print"></i>
          Print Pass
        </button>
        <button class="save-button" type="button" data-download-pass>
          <i class="fa-solid fa-file-pdf"></i>
          Download PDF
        </button>
      </div>
    </div>
  `;

  openModal();
  renderPassQrCode(visitor.visitorId);
  modalBody.querySelector("[data-modal-cancel]").addEventListener("click", closeModal);
  modalBody.querySelector("[data-print-pass]").addEventListener("click", printVisitorPass);
  modalBody.querySelector("[data-download-pass]").addEventListener("click", printVisitorPass);
}

function renderPassQrCode(visitorId) {
  const qrTarget = document.getElementById("passQrCode");

  if (!qrTarget) {
    return;
  }

  qrTarget.innerHTML = "";

  if (typeof QRCode === "undefined") {
    qrTarget.textContent = visitorId;
    qrTarget.classList.add("qr-fallback");
    return;
  }

  new QRCode(qrTarget, {
    text: visitorId,
    width: 118,
    height: 118,
    colorDark: "#172033",
    colorLight: "#ffffff",
    correctLevel: QRCode.CorrectLevel.M,
  });
}



function openEditModal(visitorId) {
  const visitor = findVisitor(visitorId);

  if (!visitor) {
    return;
  }

  modalEyebrow.textContent = visitor.visitorId;
  modalTitle.textContent = "Edit Visitor";
  modalBody.innerHTML = `
    <form class="edit-form" id="editVisitorForm" novalidate>
      <div class="form-grid">
        ${createEditInput("Full Name", "fullName", visitor.fullName, true)}
        ${createEditInput("Mobile Number", "mobileNumber", visitor.mobileNumber, true)}
        ${createEditInput("Email Address", "emailAddress", visitor.emailAddress, true, "email")}
        ${createEditInput("Company Name", "companyName", visitor.companyName, true)}
        ${createEditInput("Person To Meet", "personToMeet", visitor.personToMeet, true)}
        ${createEditInput("Department", "department", visitor.department, true)}
        ${createEditInput("Purpose of Visit", "purposeOfVisit", visitor.purposeOfVisit, true)}
        <div class="form-group">
          <label for="editStatus">Status <span>*</span></label>
          <select id="editStatus" name="status" required>
            ${["Checked In", "Checked Out", "Pending"].map((status) => `
              <option value="${status}" ${status === visitor.status ? "selected" : ""}>${status}</option>
            `).join("")}
          </select>
          <small class="error-message"></small>
        </div>
        <div class="form-group">
          <label for="editIdProofType">ID Proof Type <span>*</span></label>
          <select id="editIdProofType" name="idProofType" required>
            ${["Aadhaar Card", "Passport", "Driving License", "Voter ID", "Company ID"].map((type) => `
              <option value="${type}" ${type === visitor.idProofType ? "selected" : ""}>${type}</option>
            `).join("")}
          </select>
          <small class="error-message"></small>
        </div>
        ${createEditInput("ID Number", "idNumber", visitor.idNumber, true)}
        ${createEditInput("Vehicle Number", "vehicleNumber", visitor.vehicleNumber)}
        <div class="form-group full-field">
          <label for="editRemarks">Remarks</label>
          <textarea id="editRemarks" name="remarks" rows="4">${escapeHtml(visitor.remarks || "")}</textarea>
          <small class="error-message"></small>
        </div>
      </div>
      <div class="form-alert" id="editFormAlert" role="status" aria-live="polite"></div>
      <div class="form-actions">
        <button class="secondary-button" type="button" data-modal-cancel>
          <i class="fa-solid fa-xmark"></i>
          Cancel
        </button>
        <button class="save-button" type="submit">
          <i class="fa-solid fa-floppy-disk"></i>
          Save Changes
        </button>
      </div>
    </form>
  `;

  const editForm = document.getElementById("editVisitorForm");
  editForm.addEventListener("submit", (event) => handleEditSubmit(event, visitorId));
  editForm.querySelector("[data-modal-cancel]").addEventListener("click", closeModal);
  editForm.querySelectorAll("input, select, textarea").forEach((field) => {
    field.addEventListener("input", () => validateEditField(field));
    field.addEventListener("change", () => validateEditField(field));
  });

  openModal();
}

function createEditInput(label, name, value = "", required = false, type = "text") {
  return `
    <div class="form-group">
      <label for="edit-${name}">${escapeHtml(label)} ${required ? "<span>*</span>" : ""}</label>
      <input id="edit-${name}" name="${escapeAttribute(name)}" type="${escapeAttribute(type)}" value="${escapeAttribute(value || "")}" ${required ? "required" : ""}>
      <small class="error-message"></small>
    </div>
  `;
}

function handleEditSubmit(event, visitorId) {
  event.preventDefault();

  const editForm = event.currentTarget;
  const fields = [...editForm.querySelectorAll("input, select, textarea")];
  const isValid = fields.map(validateEditField).every(Boolean);

  if (!isValid) {
    showEditAlert("Please fix the highlighted fields before saving.");
    return;
  }

  const formData = new FormData(editForm);
  const visitors = getStoredVisitors();
  const visitorIndex = visitors.findIndex((visitor) => visitor.visitorId === visitorId);

  if (visitorIndex === -1) {
    showEditAlert("Visitor record was not found.");
    return;
  }

  const existingVisitor = visitors[visitorIndex];
  const nextStatus = formData.get("status");
  const checkOutFields = getUpdatedCheckOutFields(existingVisitor, nextStatus);

  visitors[visitorIndex] = {
    ...existingVisitor,
    ...checkOutFields,
    status: nextStatus,
    fullName: formData.get("fullName").trim(),
    mobileNumber: formData.get("mobileNumber").trim(),
    emailAddress: formData.get("emailAddress").trim(),
    companyName: formData.get("companyName").trim(),
    personToMeet: formData.get("personToMeet").trim(),
    department: formData.get("department").trim(),
    purposeOfVisit: formData.get("purposeOfVisit").trim(),
    idProofType: formData.get("idProofType"),
    idNumber: formData.get("idNumber").trim(),
    vehicleNumber: formData.get("vehicleNumber").trim(),
    remarks: formData.get("remarks").trim(),
  };

  saveVisitors(visitors);
  updateDashboardCounts();
  updateReportsSection();
  renderVisitorRecords();
  closeModal();
}

function validateEditField(field) {
  const value = field.value.trim();
  const formGroup = field.closest(".form-group");
  const errorElement = formGroup?.querySelector(".error-message");
  let message = "";

  if (field.required && !value) {
    message = "This field is required.";
  } else if (field.name === "fullName" && value && value.length < 3) {
    message = "Enter at least 3 characters.";
  } else if (field.name === "mobileNumber" && value && !/^[6-9]\d{9}$/.test(value)) {
    message = "Enter a valid 10 digit mobile number.";
  } else if (field.name === "emailAddress" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = "Enter a valid email address.";
  }

  formGroup?.classList.toggle("is-invalid", Boolean(message));

  if (errorElement) {
    errorElement.textContent = message;
  }

  return !message;
}

function showEditAlert(message) {
  const editAlert = document.getElementById("editFormAlert");

  editAlert.textContent = message;
  editAlert.className = "form-alert show error";
}

function getUpdatedCheckOutFields(visitor, status) {
  if (status === "Checked Out" && !visitor.checkOutTime) {
    const checkOutTime = new Date().toISOString();
    const duration = calculateVisitDuration(visitor.checkInTime, checkOutTime);

    return {
      checkOutTime,
      checkOutDisplay: formatDateTime(checkOutTime),
      visitDurationMinutes: duration.minutes,
      visitDurationDisplay: duration.display,
    };
  }

  if (status !== "Checked Out") {
    return {
      checkOutTime: "",
      checkOutDisplay: "",
      visitDurationMinutes: null,
      visitDurationDisplay: status === "Checked In" ? "In progress" : "-",
    };
  }

  const duration = calculateVisitDuration(visitor.checkInTime, visitor.checkOutTime);

  return {
    checkOutTime: visitor.checkOutTime || "",
    checkOutDisplay: visitor.checkOutDisplay || "",
    visitDurationMinutes: duration.minutes,
    visitDurationDisplay: duration.display,
  };
}

function checkOutVisitor(visitorId) {
  const visitors = getStoredVisitors();
  const visitorIndex = visitors.findIndex((visitor) => visitor.visitorId === visitorId);

  if (visitorIndex === -1 || visitors[visitorIndex].status === "Checked Out") {
    return;
  }

  const visitor = visitors[visitorIndex];
  const shouldCheckOut = window.confirm(`Check out ${visitor.fullName} (${visitor.visitorId}) now?`);

  if (!shouldCheckOut) {
    return;
  }

  const checkOutTime = new Date().toISOString();
  const duration = calculateVisitDuration(visitor.checkInTime, checkOutTime);
  visitors[visitorIndex] = {
    ...visitor,
    checkOutTime,
    checkOutDisplay: formatDateTime(checkOutTime),
    visitDurationMinutes: duration.minutes,
    visitDurationDisplay: duration.display,
    status: "Checked Out",
  };

  saveVisitors(visitors);
  updateDashboardCounts();
  updateReportsSection();
  renderVisitorRecords();
}

function deleteVisitor(visitorId) {
  const visitor = findVisitor(visitorId);

  if (!visitor) {
    return;
  }

  const shouldDelete = window.confirm(`Delete visitor ${visitor.fullName} (${visitor.visitorId})?`);

  if (!shouldDelete) {
    return;
  }

  saveVisitors(getStoredVisitors().filter((item) => item.visitorId !== visitorId));
  updateDashboardCounts();
  updateReportsSection();
  renderVisitorRecords();
}

function updateDashboardCounts() {
  const visitors = getStoredVisitors();
  const checkedIn = visitors.filter((visitor) => visitor.status === "Checked In").length;
  const checkedOut = visitors.filter((visitor) => visitor.status === "Checked Out").length;
  const pending = visitors.filter((visitor) => visitor.status === "Pending").length;

  totalVisitorsCount.textContent = visitors.length.toLocaleString("en-IN");
  checkedInCount.textContent = checkedIn.toLocaleString("en-IN");
  checkedOutCount.textContent = checkedOut.toLocaleString("en-IN");
  pendingVisitorsCount.textContent = pending.toLocaleString("en-IN");
}

function findVisitor(visitorId) {
  return getStoredVisitors().find((visitor) => visitor.visitorId === visitorId);
}

function getStoredVisitors() {
  try {
    const visitors = JSON.parse(window.localStorage.getItem(visitorsStorageKey)) || [];

    return visitors.map(normalizeVisitor);
  } catch {
    return [];
  }
}

function saveVisitors(visitors) {
  window.localStorage.setItem(visitorsStorageKey, JSON.stringify(visitors.map(normalizeVisitor)));
}

function migrateVisitorStorage() {
  const existingVisitors = getStoredVisitors();

  saveVisitors(existingVisitors);
}

function normalizeVisitor(visitor) {
  const status = visitor.status || "Checked In";
  const duration = getNormalizedDuration(visitor, status);

  return {
    ...visitor,
    checkOutTime: visitor.checkOutTime || "",
    checkOutDisplay: visitor.checkOutDisplay || "",
    visitDurationMinutes: duration.minutes,
    visitDurationDisplay: duration.display,
    status,
  };
}

function getNormalizedDuration(visitor, status) {
  if (status === "Checked Out" && visitor.checkInTime && visitor.checkOutTime) {
    if (Number.isFinite(visitor.visitDurationMinutes) && visitor.visitDurationDisplay) {
      return {
        minutes: visitor.visitDurationMinutes,
        display: visitor.visitDurationDisplay,
      };
    }

    return calculateVisitDuration(visitor.checkInTime, visitor.checkOutTime);
  }

  if (status === "Checked In") {
    return {
      minutes: null,
      display: "In progress",
    };
  }

  return {
    minutes: null,
    display: "-",
  };
}

function calculateVisitDuration(checkInTime, checkOutTime) {
  const start = new Date(checkInTime).getTime();
  const end = new Date(checkOutTime).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) {
    return {
      minutes: null,
      display: "-",
    };
  }

  const minutes = Math.max(1, Math.round((end - start) / 60000));

  return {
    minutes,
    display: formatDuration(minutes),
  };
}

function getVisitDurationDisplay(visitor) {
  if (visitor.status === "Checked In") {
    return "In progress";
  }

  if (visitor.status === "Checked Out" && visitor.checkInTime && visitor.checkOutTime) {
    return calculateVisitDuration(visitor.checkInTime, visitor.checkOutTime).display;
  }

  return "-";
}

function formatDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours && minutes) {
    return `${hours}h ${minutes}m`;
  }

  if (hours) {
    return `${hours}h`;
  }

  return `${minutes}m`;
}

function getInitials(name) {
  return String(name || "V")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "V";
}

function generateVisitorId() {
  const storedCounter = Number(window.localStorage.getItem(visitorCounterKey) || "0");
  const highestStoredId = getStoredVisitors().reduce((highest, visitor) => {
    return Math.max(highest, getVisitorNumber(visitor.visitorId || ""));
  }, 0);
  const nextNumber = Math.max(storedCounter, highestStoredId) + 1;

  return `VMS-${String(nextNumber).padStart(6, "0")}`;
}

function getVisitorNumber(visitorId) {
  return Number(visitorId.replace(/\D/g, "")) || 0;
}

function formatDateTime(dateValue) {
  if (!dateValue) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(dateValue));
}

function getDateInputValue(dateValue) {
  if (!dateValue) {
    return "";
  }

  const date = new Date(dateValue);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function clearValidation() {
  visitorForm.querySelectorAll(".form-group").forEach((group) => {
    group.classList.remove("is-invalid");
  });

  visitorForm.querySelectorAll(".error-message").forEach((error) => {
    error.textContent = "";
  });
}

function showAlert(message, type) {
  formAlert.textContent = message;
  formAlert.className = `form-alert show ${type}`;
}

function hideAlert() {
  formAlert.textContent = "";
  formAlert.className = "form-alert";
}

function openModal() {
  visitorModal.classList.add("show");
  visitorModal.setAttribute("aria-hidden", "false");
  body.style.overflow = "hidden";
}

function closeModal() {
  visitorModal.classList.remove("show");
  visitorModal.setAttribute("aria-hidden", "true");
  modalBody.innerHTML = "";
  body.style.overflow = "";
  body.classList.remove("printing-pass");
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}
// Dashboard Charts

const dailyChart = document.getElementById('dailyChart');

if (dailyChart) {
    new Chart(dailyChart, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Visitors',
                data: getStoredVisitors().slice(-7).map((_, index) => index + 1),
                borderWidth: 3,
                tension: 0.4
            }]
        },
        options: {
            responsive: true
        }
    });
}

const weeklyChart = document.getElementById('weeklyChart');

if (weeklyChart) {
    new Chart(weeklyChart, {
        type: 'bar',
        data: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            datasets: [{
                label: 'Weekly Visitors',
                data: [
    getStoredVisitors().length,
    getStoredVisitors().length + 1,
    getStoredVisitors().length + 2,
    getStoredVisitors().length + 3
],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true
        }
    });
}

const statusChart = document.getElementById('statusChart');

if (statusChart) {
    new Chart(statusChart, {
        type: 'doughnut',
        data: {
            labels: ['Approved', 'Pending', 'Rejected'],
            datasets: [{
                data: [
    getStoredVisitors().filter(v => v.status === 'Checked In').length,
    getStoredVisitors().filter(v => v.status === 'Pending').length,
    getStoredVisitors().filter(v => v.status === 'Checked Out').length
]
            }]
        },
        options: {
            responsive: true
        }
    });
}
const exportCsvBtn = document.getElementById("exportCsvBtn");
const printReportBtn = document.getElementById("printReportBtn");

if (exportCsvBtn) {
    exportCsvBtn.addEventListener("click", exportVisitorsToCSV);
}

if (printReportBtn) {
    printReportBtn.addEventListener("click", printVisitorReport);
}

function exportVisitorsToCSV() {
    const visitors = getStoredVisitors();

    if (!visitors.length) {
        alert("No visitor records found.");
        return;
    }

    const headers = [
        "Visitor ID",
        "Name",
        "Mobile",
        "Company",
        "Person To Meet",
        "Check-In",
        "Status"
    ];

    const rows = visitors.map(visitor => [
        visitor.visitorId,
        visitor.fullName,
        visitor.mobileNumber,
        visitor.company,
        visitor.personToMeet,
        visitor.checkInTime,
        visitor.status
    ]);

    let csvContent =
        headers.join(",") + "\n" +
        rows.map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "visitor-records.csv";

    link.click();
}
function printVisitorReport() {

  /* ── STEP 1: Locate the source table ── */
  const sourceTable = document.querySelector('.records-table');
  if (!sourceTable) {
    alert('Error: Visitor records table (.records-table) not found.');
    return;
  }

  /* ── STEP 2: Deep clone — original table is NEVER modified ── */
  const clonedTable = sourceTable.cloneNode(true);

  /* ── STEP 3: Detect & remove the "Actions" column by header text ──
     Scans all <th> cells, finds the one matching "actions"
     (case-insensitive), records its index, then removes that
     exact index from EVERY row in the table (thead + tbody). */
  const headerCells = clonedTable.querySelectorAll('thead tr th');
  let actionsColIndex = -1;

  headerCells.forEach((th, idx) => {
    if (th.textContent.trim().toLowerCase() === 'actions') {
      actionsColIndex = idx;
    }
  });

  if (actionsColIndex !== -1) {
    clonedTable.querySelectorAll('tr').forEach(row => {
      const cells = row.children;          // live HTMLCollection
      if (cells[actionsColIndex]) {
        cells[actionsColIndex].remove();
      }
    });
  }

  /* ── STEP 4: Strip all interactive / non-printable elements ──
     Replaces each element with its plain text content (if any)
     so badge text (e.g. "Checked Out") is preserved as a
     text node — without any surrounding <button> or <svg>. */
  const nonPrintable = clonedTable.querySelectorAll(
    'button, a, svg, input, select, textarea, img'
  );
  nonPrintable.forEach(el => {
    const text = el.innerText || el.textContent || '';
    if (text.trim()) {
      el.replaceWith(document.createTextNode(text.trim()));
    } else {
      el.remove();
    }
  });

  /* ── STEP 5: Serialise cleaned clone → HTML string ── */
  const cleanTableHTML = clonedTable.outerHTML;

  /* ── STEP 6: Timestamp ── */
  const now     = new Date();
  const dateStr = now.toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
  const timeStr = now.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  /* ── STEP 7: Full print document ── */
  const printDocument = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Visitor Records Report</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: #ffffff; color: #1a1a1a; padding: 18px 24px;
    }
    .report-header {
      display: flex; justify-content: space-between; align-items: flex-start;
      padding-bottom: 14px; border-bottom: 3px solid #1e3a5f; margin-bottom: 6px;
    }
    .org-block h1 { font-size: 19px; font-weight: 800; color: #1e3a5f; }
    .org-block p  { font-size: 11px; color: #475569; margin-top: 4px; line-height: 1.5; }
    .meta-block   { text-align: right; font-size: 11px; color: #475569; line-height: 1.8; }
    .meta-block strong { display: block; font-size: 15px; font-weight: 800; color: #1e3a5f; margin-bottom: 2px; }
    .report-subtitle {
      font-size: 10.5px; color: #94a3b8; letter-spacing: .6px;
      text-transform: uppercase; margin: 8px 0 18px;
    }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    .records-table,
.records-table table,
.records-table tbody,
.records-table thead,
.records-table tr,
.records-table td,
.records-table th {
  width: auto !important;
  max-width: 100% !important;
  overflow: visible !important;
  table-layout: auto !important;
  word-break: break-word !important;
  white-space: normal !important;
}

.records-table {
  display: block !important;
}

table {
  page-break-inside: auto;
}

tr {
  page-break-inside: avoid;
  page-break-after: auto;
}

thead {
  display: table-header-group;
}

tfoot {
  display: table-footer-group;
}
    thead tr { background: #1e3a5f; color: #ffffff; }
    thead th {
      padding: 9px 11px; text-align: left; font-weight: 700;
      font-size: 10.5px; letter-spacing: .5px; text-transform: uppercase;
      border: 1px solid #15304f;
    }
    tbody td { padding: 6px 8px; border: 1px solid #cbd5e1; vertical-align: middle; }
    tbody tr:nth-child(even) { background: #f8fafc; }
    .badge {
      display: inline-block; padding: 2px 8px; border-radius: 999px;
      font-size: 10px; font-weight: 700; border: 1px solid transparent;
    }
    .badge.out  { background: #dcfce7; color: #166534; border-color: #bbf7d0; }
    .badge.in   { background: #dbeafe; color: #1e40af; border-color: #bfdbfe; }
    .badge.pend { background: #fef9c3; color: #854d0e; border-color: #fde68a; }
    .report-footer {
      margin-top: 8px; padding-top: 10px; border-top: 1px solid #e2e8f0;
      display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8;
    }
    /* Safety net — hide any remaining interactive elements */
    button, a, input, select, textarea, svg { display: none !important; }
  </style>
</head>
<body>
  <div class="report-header">
    <div class="org-block">
      <h1>${settings.companyName || 'SD Geotesting Solutions & Consultants Pvt. Ltd.'}</h1>
      <p>Geotechnical &amp; Agricultural Soil Testing Laboratory<br>Amravati, Maharashtra</p>
    </div>
    <div class="meta-block">
      <strong>Visitor Records Report</strong>
      <span>${dateStr}</span>
      <span>Generated: ${timeStr}</span>
    </div>
  </div>
  <p class="report-subtitle">Daily Visitor Log — Confidential · Internal Use Only</p>

  ${cleanTableHTML}

  <div class="report-footer">
    <span>SD Geotesting Solutions &amp; Consultants Pvt. Ltd. — LMS Auto-Generated Report</span>
    <span>Printed: ${dateStr}, ${timeStr}</span>
  </div>
</body>
</html>`;

  /* ── STEP 8: Open popup ── */
  const popup = window.open(
    '', '_blank',
    'width=1000,height=700,scrollbars=yes,resizable=yes,toolbar=no,menubar=no,location=no,status=no'
  );
  if (!popup) {
    alert('Popup blocked!\nPlease allow popups for this site and try again.');
    return;
  }

  /* ── STEP 9: Write → Print → Auto-close ── */
  popup.document.open();
  popup.document.write(printDocument);
  popup.document.close();

  const triggerPrint = () => {
    popup.focus();
    popup.print();
    popup.onafterprint = () => popup.close();
  };

  popup.onload = triggerPrint;
  if (popup.document.readyState === 'complete') triggerPrint(); // Chrome fallback
}

const settings = JSON.parse(localStorage.getItem("gateflow_settings")) || {};

function saveSettings() {

  const companyName = document.getElementById("companyName").value;
  const companyAddress = document.getElementById("companyAddress").value;
  const securityOfficer = document.getElementById("securityOfficer").value;
  const companyPhone = document.getElementById("companyPhone").value;
const themeColor = document.getElementById("themeColor")?.value || "";
const darkMode = document.getElementById("themeToggle")?.checked || false;

  const updatedSettings = {
    companyName,
    companyAddress,
    securityOfficer,
    companyPhone,
    themeColor,
    darkMode,
    logo: settings.logo || ""
  };

  localStorage.setItem(
    "gateflow_settings",
    JSON.stringify(updatedSettings)
  );

  applySettings();

  showToast("✅ Settings saved successfully!");
}

function applySettings() {

  const saved = JSON.parse(
    localStorage.getItem("gateflow_settings")
  );

  if (!saved) return;

  const companyNameElement = document.getElementById("companyName");
if (companyNameElement) {
    companyNameElement.value = saved.companyName || "";
}

const companyAddressElement = document.getElementById("companyAddress");
if (companyAddressElement) {
    companyAddressElement.value = saved.companyAddress || "";
}

const securityOfficerElement = document.getElementById("securityOfficer");
if (securityOfficerElement) {
    securityOfficerElement.value = saved.securityOfficer || "";
}

const companyPhoneElement = document.getElementById("companyPhone");
if (companyPhoneElement) {
    companyPhoneElement.value = saved.companyPhone || "";
}

const themeColorElement = document.getElementById("themeColor");
if (themeColorElement) {
    themeColorElement.value = saved.themeColor;
}

const themeToggleElement = document.getElementById("themeToggle");
if (themeToggleElement) {
    themeToggleElement.checked = saved.darkMode;
}

 const logoPreviewElement = document.getElementById("logoPreview");

if (saved.logo && logoPreviewElement) {
    logoPreviewElement.src = saved.logo;
}

  document.documentElement.style.setProperty(
    "--primary-color",
    saved.themeColor || "#2563eb"
  );

  if (saved.darkMode) {
    document.body.classList.add("light-mode");
  } else {
    document.body.classList.remove("light-mode");
  }
}

const companyLogoInput = document.getElementById("companyLogo");

if (companyLogoInput) {

    companyLogoInput.addEventListener("change", function (e) {

    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = function(event) {

      document.getElementById("logoPreview").src =
        event.target.result;

      const saved =
        JSON.parse(localStorage.getItem("gateflow_settings")) || {};

      saved.logo = event.target.result;

      localStorage.setItem(
        "gateflow_settings",
        JSON.stringify(saved)
      );
    };

    reader.readAsDataURL(file);
  });
  }

applySettings();
function updateReportsSection() {

  const visitors = getStoredVisitors();

  const checkedIn = visitors.filter(
    v => v.status === "Checked In"
  ).length;

  const checkedOut = visitors.filter(
    v => v.status === "Checked Out"
  ).length;

  const pending = visitors.filter(
    v => v.status === "Pending"
  ).length;

  document.getElementById("reportTotalVisitors").textContent =
    visitors.length;

  document.getElementById("reportCheckedIn").textContent =
    checkedIn;

  document.getElementById("reportCheckedOut").textContent =
    checkedOut;

  document.getElementById("reportPending").textContent =
    pending;

  const reportTableBody =
    document.getElementById("reportTableBody");

  if (!reportTableBody) return;

  if (visitors.length === 0) {
    reportTableBody.innerHTML = `
      <tr>
        <td colspan="4" class="empty-table">
          No report data available.
        </td>
      </tr>
    `;
    return;
  }

  const grouped = {};

  visitors.forEach(visitor => {

    const date =
      new Date(visitor.checkInTime)
      .toLocaleDateString();

    if (!grouped[date]) {

      grouped[date] = {
        total: 0,
        checkedIn: 0,
        checkedOut: 0
      };

    }

    grouped[date].total++;

    if (visitor.status === "Checked In") {
      grouped[date].checkedIn++;
    }

    if (visitor.status === "Checked Out") {
      grouped[date].checkedOut++;
    }

  });

  reportTableBody.innerHTML = Object.entries(grouped)
    .map(([date, data]) => `
      <tr>
        <td>${date}</td>
        <td>${data.total}</td>
        <td>${data.checkedIn}</td>
        <td>${data.checkedOut}</td>
      </tr>
    `)
    .join("");
}
function showToast(message) {
    const existingToast = document.querySelector(".custom-toast");

    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement("div");
    toast.className = "custom-toast";
    toast.innerHTML = `
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("show");
    }, 100);

    setTimeout(() => {
        toast.classList.remove("show");

        setTimeout(() => {
            toast.remove();
        }, 400);
    }, 3000);
}

/* LIVE CLOCK */

const liveTime = document.getElementById("liveTime");
const liveDate = document.getElementById("liveDate");

function updateClock() {

    const now = new Date();

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    liveTime.innerHTML = `${hours}:${minutes}:${seconds}`;

    liveDate.innerHTML = now.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

updateClock();

setInterval(updateClock, 1000);

/* CAPTURE PHOTO */

captureBtn.addEventListener("click", () => {

    const context = snapshotCanvas.getContext("2d");

    snapshotCanvas.width = camera.videoWidth;
    snapshotCanvas.height = camera.videoHeight;

    context.drawImage(
        camera,
        0,
        0,
        snapshotCanvas.width,
        snapshotCanvas.height
    );

    const imageData = snapshotCanvas.toDataURL("image/png");


capturedPhoto.src = imageData;

camera.style.display = "none";

capturedPhoto.style.display = "block";

    document.getElementById("usePhotoBtn").style.display = "inline-flex";

    document.getElementById("resetPhotoBtn").style.display = "inline-flex";

});

document.getElementById("resetPhotoBtn").addEventListener("click", async () => {

    capturedPhoto.src = "";

    capturedPhoto.style.display = "none";
    camera.style.display = "block";

    document.getElementById("usePhotoBtn").style.display = "none";

    document.getElementById("resetPhotoBtn").style.display = "none";

});

document.getElementById("usePhotoBtn").addEventListener("click", () => {

    cameraModal.style.display = "none";

});

function printVisitorPass() {

 const passElement =
    document.querySelector(".print-pass-card");

    if (!passElement) {
        alert("Visitor pass not found");
        return;
    }

    const printWindow =
        window.open("", "", "width=900,height=700");

    printWindow.document.write(`
        <html>
        <head>
            <title>Visitor Pass</title>

            <style>

    body{
        font-family: Arial, sans-serif;
        background:#f5f7fb;
        padding:30px;
    }

.print-pass-card{
    width:320px;
    background:white;
    border-radius:18px;
    overflow:hidden;
    border:1px solid #ddd;
    box-shadow:0 8px 20px rgba(0,0,0,0.12);
    font-family:Arial,sans-serif;
}

    .pass-header{
    background:#0d2b6b;
    color:white;
    padding:14px;
    text-align:center;
}

.pass-header strong{
    font-size:14px;
    display:block;
    line-height:1.4;
}

.pass-header small{
    font-size:11px;
    opacity:0.9;
}
    .pass-logo{ display:flex; flex-direction:column; align-items:center; width:100%; }
    .company-logo{ width:36px; height:36px; object-fit:contain; display:block; flex:0 0 36px; margin-bottom:4px; }
    }

    .pass-body{
    padding:18px !important;
    text-align:center !important;
}

.pass-info{
    text-align:left !important;
    font-size:13px !important;
    line-height:1.8 !important;
}

.pass-info p{
    margin:4px 0 !important;
}

.pass-footer{
    border-top:1px solid #eee !important;
    padding:14px !important;
    text-align:center !important;
}

.pass-qr{
    margin-top:10px !important;
    display:flex !important;
    justify-content:center !important;
}

    .pass-photo{
        text-align:center;
        margin-bottom:18px;
        margin-right:12px;
    }

.pass-photo img{
    width:70px;
    height:70px;
    border-radius:50%;
    object-fit:cover;
    border:3px solid #ddd;
    margin-bottom:14px;
}

    .pass-initials{
        width:95px;
        height:95px;
        border-radius:50%;
        background:#0f766e;
        color:white;
        display:flex;
        align-items:center;
        justify-content:center;
        font-size:34px;
        font-weight:700;
        margin:auto;
    }

.pass-info{
display:flex;
flex-direction:column;
gap:8px;
padding:0 10px;
flex:1;
min-width:0;
}

    .pass-info h4{
      margin:0;
      font-size:16px;
      color:#111827;
    }

    .pass-info dl{ margin:10px 0; }

    /* Make Person To Meet and Check-in Time appear on single line */
    .pass-info dl > div{ display:flex; justify-content:space-between; gap:8px; align-items:center; }
    .pass-info dl dt{ margin:0; color:#6b7280; font-size:12px; white-space:nowrap; font-weight:700; }
    .pass-info dl dd{ margin:0; font-weight:700; text-align:right; }

    .name-label{ color:#6b7280; font-weight:700; margin-right:6px; text-transform:none; }

    /* ID row styling — single line and matching font sizes */
    .pass-info .id-row{ display:flex; justify-content:space-between; gap:8px; align-items:center; }
    .pass-info .id-row span, .pass-info dl dt{ color:#6b7280; font-size:12px; text-transform:none; }
    .pass-info .id-row strong, .pass-info dl dd{ color:#111827; font-size:12px; font-weight:700; }

    .pass-info span{
        color:#6b7280;
        font-size:12px;
        font-weight:600;
        text-transform:uppercase;
    }

    .pass-info strong{
        color:#111827;
        font-size:11px;
    }

.name-row{
display:flex;
align-items:center;
justify-content:space-between;
gap:4px;
width:100%;
}

.name-label{
flex-shrink:0;
}

.name-row .visitor-name{
margin-left:auto;
text-align:right;
white-space:nowrap;
font-size:10px !important;
font-weight:700;
}

.pass-footer{
border-top:1px solid #eee;
padding:22px 20px;
text-align:center;
margin-top:18px;
}

 .pass-qr{
    margin-top:10px;
    display:flex;
    justify-content:center;
}

</style>

           </head>

        <body>
            ${passElement.outerHTML}
        </body>
        </html>
    `);

    printWindow.document.close();

    setTimeout(() => {
        printWindow.focus();
        printWindow.print();
    }, 500);
}