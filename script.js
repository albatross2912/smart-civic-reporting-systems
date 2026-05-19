import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* =========================
   FIREBASE CONFIG
========================= */

const firebaseConfig = {
  apiKey: "AIzaSyDbFWy2WKU3mfT0XcbquDvZCWwCeYr-B_k",
  authDomain: "local-problem-reporting-app.firebaseapp.com",
  projectId: "local-problem-reporting-app",
  storageBucket: "local-problem-reporting-app.firebasestorage.app",
  messagingSenderId: "483455653102",
  appId: "1:483455653102:web:424010495da8453b8a0fff",
  measurementId: "G-S3HK4N6FHD"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/* =========================
   CLOUDINARY CONFIG
========================= */

const CLOUD_NAME = "dqgwwfm0r";
const UPLOAD_PRESET = "civicfix_upload";

/* =========================
   ADMIN EMAIL
========================= */

const ADMIN_EMAIL = "simpleboy299992@gmail.com";

/* =========================
   ELEMENTS
========================= */

const sections = document.querySelectorAll(".section");

const homeSection = document.getElementById("homeSection");
const authSection = document.getElementById("authSection");
const reportSection = document.getElementById("reportSection");
const dashboardSection = document.getElementById("dashboardSection");
const adminSection = document.getElementById("adminSection");

const homeBtn = document.getElementById("homeBtn");
const startBtn = document.getElementById("startBtn");

const reportNavBtn = document.getElementById("reportNavBtn");
const dashboardNavBtn = document.getElementById("dashboardNavBtn");
const adminNavBtn = document.getElementById("adminNavBtn");
const logoutBtn = document.getElementById("logoutBtn");

const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");

const email = document.getElementById("email");
const password = document.getElementById("password");
const authMsg = document.getElementById("authMsg");

const category = document.getElementById("category");
const description = document.getElementById("description");
const imageInput = document.getElementById("imageInput");
const reportMsg = document.getElementById("reportMsg");

const locationBtn = document.getElementById("locationBtn");
const submitBtn = document.getElementById("submitBtn");

const userReports = document.getElementById("userReports");
const adminReports = document.getElementById("adminReports");

const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");

/* =========================
   VARIABLES
========================= */

let currentUser = null;

let selectedLat = 23.2599;
let selectedLng = 77.4126;

let map;
let marker;

let adminMap;
let markersLayer;

let allReports = [];

let statusChart = null;

let unsubscribeUserReports = null;
let unsubscribeAdminReports = null;

/* =========================
   SECTION HANDLER
========================= */

function showSection(section) {
  sections.forEach(sec => {
    sec.classList.remove("active");
  });

  section.classList.add("active");
}

/* =========================
   NAVIGATION
========================= */

homeBtn.onclick = () => {
  showSection(homeSection);
};

startBtn.onclick = () => {
  showSection(authSection);
};

reportNavBtn.onclick = () => {
  if (!currentUser) {
    showSection(authSection);
    return;
  }

  showSection(reportSection);

  setTimeout(() => {
    if (map) {
      map.invalidateSize();
    }
  }, 300);
};

dashboardNavBtn.onclick = () => {
  if (!currentUser) {
    showSection(authSection);
    return;
  }

  showSection(dashboardSection);
};

adminNavBtn.onclick = () => {
  if (!currentUser || currentUser.email !== ADMIN_EMAIL) {
    alert("Admin access only");
    return;
  }

  showSection(adminSection);

  setTimeout(() => {
    if (adminMap) {
      adminMap.invalidateSize();
    }
  }, 300);
};

/* =========================
   USER MAP
========================= */

function initMap() {
  if (map) return;

  map = L.map("map").setView([selectedLat, selectedLng], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(map);

  marker = L.marker([selectedLat, selectedLng], {
    draggable: true
  }).addTo(map);

  marker.on("dragend", () => {
    const position = marker.getLatLng();

    selectedLat = position.lat;
    selectedLng = position.lng;
  });
}

initMap();

/* =========================
   LOCATION DETECTION
========================= */

locationBtn.onclick = () => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported in your browser.");
    return;
  }

  locationBtn.disabled = true;
  locationBtn.innerText = "Detecting location...";

  navigator.geolocation.getCurrentPosition(
    position => {
      selectedLat = position.coords.latitude;
      selectedLng = position.coords.longitude;

      map.setView([selectedLat, selectedLng], 16);
      marker.setLatLng([selectedLat, selectedLng]);

      locationBtn.disabled = false;
      locationBtn.innerText = "📍 Detect Location";
    },
    () => {
      alert("Location permission denied.");

      locationBtn.disabled = false;
      locationBtn.innerText = "📍 Detect Location";
    }
  );
};

/* =========================
   AUTH
========================= */

signupBtn.onclick = async () => {
  const userEmail = email.value.trim();
  const userPassword = password.value.trim();

  if (!userEmail || !userPassword) {
    authMsg.style.color = "red";
    authMsg.innerText = "Please enter email and password.";
    return;
  }

  try {
    authMsg.style.color = "#2563eb";
    authMsg.innerText = "Creating account...";

    await createUserWithEmailAndPassword(
      auth,
      userEmail,
      userPassword
    );

    authMsg.style.color = "green";
    authMsg.innerText = "Account created successfully!";
  } catch (error) {
    authMsg.style.color = "red";
    authMsg.innerText = error.message;
  }
};

loginBtn.onclick = async () => {
  const userEmail = email.value.trim();
  const userPassword = password.value.trim();

  if (!userEmail || !userPassword) {
    authMsg.style.color = "red";
    authMsg.innerText = "Please enter email and password.";
    return;
  }

  try {
    authMsg.style.color = "#2563eb";
    authMsg.innerText = "Logging in...";

    await signInWithEmailAndPassword(
      auth,
      userEmail,
      userPassword
    );

    authMsg.style.color = "green";
    authMsg.innerText = "Login successful!";
  } catch (error) {
    authMsg.style.color = "red";
    authMsg.innerText = error.message;
  }
};

/* =========================
   AUTH STATE
========================= */

onAuthStateChanged(auth, user => {
  if (user) {
    currentUser = user;

    homeBtn.classList.remove("hidden");
    startBtn.classList.add("hidden");

    logoutBtn.classList.remove("hidden");
    reportNavBtn.classList.remove("hidden");
    dashboardNavBtn.classList.remove("hidden");

    if (user.email === ADMIN_EMAIL) {
      adminNavBtn.classList.remove("hidden");
      initAdminDashboard();
    } else {
      adminNavBtn.classList.add("hidden");
    }

    loadUserReports();

    showSection(homeSection);
  } else {
    currentUser = null;

    homeBtn.classList.remove("hidden");
    startBtn.classList.remove("hidden");

    logoutBtn.classList.add("hidden");
    reportNavBtn.classList.add("hidden");
    dashboardNavBtn.classList.add("hidden");
    adminNavBtn.classList.add("hidden");

    if (unsubscribeUserReports) {
      unsubscribeUserReports();
      unsubscribeUserReports = null;
    }

    if (unsubscribeAdminReports) {
      unsubscribeAdminReports();
      unsubscribeAdminReports = null;
    }

    userReports.innerHTML = "";
    adminReports.innerHTML = "";

    showSection(homeSection);
  }
});

/* =========================
   LOGOUT
========================= */

logoutBtn.onclick = async () => {
  await signOut(auth);
};

/* =========================
   IMAGE UPLOAD
========================= */

async function uploadImage(file) {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData
    }
  );

  const data = await response.json();

  if (!data.secure_url) {
    throw new Error("Image upload failed. Check Cloudinary preset.");
  }

  return data.secure_url;
}

/* =========================
   SUBMIT REPORT
========================= */

submitBtn.onclick = async () => {
  if (!currentUser) {
    reportMsg.style.color = "red";
    reportMsg.innerText = "Please login first.";
    showSection(authSection);
    return;
  }

  if (!category.value || !description.value.trim() || !imageInput.files[0]) {
    reportMsg.style.color = "red";
    reportMsg.innerText = "Please fill all fields.";
    return;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.innerText = "Submitting...";

    reportMsg.style.color = "#2563eb";
    reportMsg.innerText = "Uploading image...";

    const imageUrl = await uploadImage(imageInput.files[0]);

    reportMsg.innerText = "Saving report...";

    await addDoc(collection(db, "reports"), {
      userId: currentUser.uid,
      userEmail: currentUser.email,
      category: category.value,
      description: description.value.trim(),
      imageUrl: imageUrl,
      latitude: selectedLat,
      longitude: selectedLng,
      status: "Pending",
      createdDate: new Date().toLocaleString(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    reportMsg.style.color = "green";
    reportMsg.innerText = "Report submitted successfully!";

    category.value = "";
    description.value = "";
    imageInput.value = "";

    submitBtn.disabled = false;
    submitBtn.innerText = "Submit Report";

    showSection(dashboardSection);
  } catch (error) {
    reportMsg.style.color = "red";
    reportMsg.innerText = error.message;

    submitBtn.disabled = false;
    submitBtn.innerText = "Submit Report";
  }
};

/* =========================
   USER REPORTS
========================= */

function loadUserReports() {
  if (!currentUser) return;

  if (unsubscribeUserReports) {
    unsubscribeUserReports();
  }

  const q = query(
    collection(db, "reports"),
    where("userId", "==", currentUser.uid)
  );

  unsubscribeUserReports = onSnapshot(
    q,
    snapshot => {
      userReports.innerHTML = "";

      if (snapshot.empty) {
        userReports.innerHTML = `
          <p>
            No reports found. Submit your first local problem report.
          </p>
        `;
        return;
      }

      const reportsArray = [];

      snapshot.forEach(docSnap => {
        reportsArray.push({
          id: docSnap.id,
          ...docSnap.data()
        });
      });

      reportsArray.sort((a, b) => {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        return dateB - dateA;
      });

      reportsArray.forEach(data => {
        userReports.innerHTML += `
          <div class="report-card">
            <img src="${data.imageUrl}" alt="Report Image">

            <div class="report-content">
              <h3>${data.category}</h3>

              <p>${data.description}</p>

              <p>
                <b>Status:</b>
                <span class="status ${data.status.replace(" ", "-")}">
                  ${data.status}
                </span>
              </p>

              <p>📅 ${data.createdDate || "Not available"}</p>

              <p>
                📍 ${Number(data.latitude).toFixed(4)},
                ${Number(data.longitude).toFixed(4)}
              </p>
            </div>
          </div>
        `;
      });
    },
    error => {
      console.error("User reports error:", error);

      userReports.innerHTML = `
        <p style="color:red;">
          ${error.message}
        </p>
      `;
    }
  );
}

/* =========================
   ADMIN DASHBOARD
========================= */

function initAdminDashboard() {
  if (adminMap) {
    loadAdminReports();
    return;
  }

  adminMap = L.map("adminMap").setView([23.2599, 77.4126], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap"
  }).addTo(adminMap);

  markersLayer = L.layerGroup().addTo(adminMap);

  loadAdminReports();
}

/* =========================
   ADMIN REPORTS
========================= */

function loadAdminReports() {
  if (!currentUser || currentUser.email !== ADMIN_EMAIL) return;

  if (unsubscribeAdminReports) {
    unsubscribeAdminReports();
  }

  const q = query(collection(db, "reports"));

  unsubscribeAdminReports = onSnapshot(
    q,
    snapshot => {
      allReports = [];

      snapshot.forEach(docSnap => {
        allReports.push({
          id: docSnap.id,
          ...docSnap.data()
        });
      });

      allReports.sort((a, b) => {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        return dateB - dateA;
      });

      renderAdminReports();
      updateStats();
      updateMapMarkers();
      updateChart();
    },
    error => {
      console.error("Admin reports error:", error);

      adminReports.innerHTML = `
        <p style="color:red;">
          ${error.message}
        </p>
      `;
    }
  );
}

/* =========================
   FILTERS
========================= */

statusFilter.onchange = () => {
  renderAdminReports();
};

categoryFilter.onchange = () => {
  renderAdminReports();
};

/* =========================
   RENDER ADMIN REPORTS
========================= */

function renderAdminReports() {
  adminReports.innerHTML = "";

  const filtered = allReports.filter(report => {
    const statusMatch =
      statusFilter.value === "All" ||
      report.status === statusFilter.value;

    const categoryMatch =
      categoryFilter.value === "All" ||
      report.category === categoryFilter.value;

    return statusMatch && categoryMatch;
  });

  if (filtered.length === 0) {
    adminReports.innerHTML = `
      <p>
        No reports found for selected filters.
      </p>
    `;
    return;
  }

  filtered.forEach(report => {
    adminReports.innerHTML += `
      <div class="report-card">
        <img src="${report.imageUrl}" alt="Report Image">

        <div class="report-content">
          <h3>${report.category}</h3>

          <p>${report.description}</p>

          <p>👤 ${report.userEmail}</p>

          <p>📅 ${report.createdDate || "Not available"}</p>

          <p>
            📍 ${Number(report.latitude).toFixed(4)},
            ${Number(report.longitude).toFixed(4)}
          </p>

          <p>
            <b>Status:</b>
            <span class="status ${report.status.replace(" ", "-")}">
              ${report.status}
            </span>
          </p>

          <select onchange="updateStatus('${report.id}', this.value)">
            <option value="Pending" ${report.status === "Pending" ? "selected" : ""}>
              Pending
            </option>

            <option value="In Progress" ${report.status === "In Progress" ? "selected" : ""}>
              In Progress
            </option>

            <option value="Resolved" ${report.status === "Resolved" ? "selected" : ""}>
              Resolved
            </option>
          </select>

          <button class="delete-btn" onclick="deleteReport('${report.id}')">
            Delete
          </button>
        </div>
      </div>
    `;
  });
}

/* =========================
   UPDATE STATUS
========================= */

window.updateStatus = async (id, status) => {
  if (!currentUser || currentUser.email !== ADMIN_EMAIL) {
    alert("Admin access only");
    return;
  }

  await updateDoc(doc(db, "reports", id), {
    status: status,
    updatedAt: serverTimestamp()
  });
};

/* =========================
   DELETE REPORT
========================= */

window.deleteReport = async id => {
  if (!currentUser || currentUser.email !== ADMIN_EMAIL) {
    alert("Admin access only");
    return;
  }

  const confirmDelete = confirm("Delete this report?");

  if (!confirmDelete) return;

  await deleteDoc(doc(db, "reports", id));
};

/* =========================
   STATS
========================= */

function updateStats() {
  const total = allReports.length;

  const pending = allReports.filter(
    report => report.status === "Pending"
  ).length;

  const progress = allReports.filter(
    report => report.status === "In Progress"
  ).length;

  const resolved = allReports.filter(
    report => report.status === "Resolved"
  ).length;

  document.getElementById("totalCount").innerText = total;
  document.getElementById("pendingCount").innerText = pending;
  document.getElementById("progressCount").innerText = progress;
  document.getElementById("resolvedCount").innerText = resolved;
}

/* =========================
   MAP MARKERS
========================= */

function updateMapMarkers() {
  if (!markersLayer) return;

  markersLayer.clearLayers();

  allReports.forEach(report => {
    if (!report.latitude || !report.longitude) return;

    const popup = `
      <b>${report.category}</b>
      <br>
      ${report.description}
      <br>
      Status: ${report.status}
    `;

    L.marker([report.latitude, report.longitude])
      .bindPopup(popup)
      .addTo(markersLayer);
  });
}

/* =========================
   CHART
========================= */

function updateChart() {
  const pending = allReports.filter(
    report => report.status === "Pending"
  ).length;

  const progress = allReports.filter(
    report => report.status === "In Progress"
  ).length;

  const resolved = allReports.filter(
    report => report.status === "Resolved"
  ).length;

  const ctx = document.getElementById("statusChart");

  if (statusChart) {
    statusChart.destroy();
  }

  statusChart = new Chart(ctx, {
    type: "doughnut",

    data: {
      labels: [
        "Pending",
        "In Progress",
        "Resolved"
      ],

      datasets: [
        {
          data: [
            pending,
            progress,
            resolved
          ]
        }
      ]
    }
  });
}
