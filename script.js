const appShell = document.querySelector("#appShell");
const loginScreen = document.querySelector("#loginScreen");
const dashboard = document.querySelector("#dashboard");
const loginForm = document.querySelector("#loginForm");
const loginMessage = document.querySelector("#loginMessage");
const forgotPassword = document.querySelector("#forgotPassword");
const resetOverlay = document.querySelector("#resetOverlay");
const resetForm = document.querySelector("#resetForm");
const resetEmail = document.querySelector("#resetEmail");
const resetMessage = document.querySelector("#resetMessage");
const sendReset = document.querySelector("#sendReset");
const closeReset = document.querySelector("#closeReset");
const logoutButton = document.querySelector("#logoutButton");
const navLinks = document.querySelectorAll("[data-view]");
const viewTitle = document.querySelector("#viewTitle");
const memberCount = document.querySelector("#memberCount");
const loginCount = document.querySelector("#loginCount");
const reportCount = document.querySelector("#reportCount");
const mailCount = document.querySelector("#mailCount");
const recentActivityList = document.querySelector("#recentActivityList");
const overviewCards = document.querySelectorAll("[data-overview-topic]");
const overviewDetail = document.querySelector("#overviewDetail");
const membersTable = document.querySelector("#membersTable");
const loginLogsTable = document.querySelector("#loginLogsTable");
const reportsTable = document.querySelector("#reportsTable");
const memberMessage = document.querySelector("#memberMessage");
const reportMessage = document.querySelector("#reportMessage");
const openMemberModal = document.querySelector("#openMemberModal");
const closeMemberModal = document.querySelector("#closeMemberModal");
const memberOverlay = document.querySelector("#memberOverlay");
const memberForm = document.querySelector("#memberForm");
const memberName = document.querySelector("#memberName");
const memberPassword = document.querySelector("#memberPassword");
const memberEmail = document.querySelector("#memberEmail");
const newMemberMessage = document.querySelector("#newMemberMessage");
const deleteMemberButton = document.querySelector("#deleteMemberButton");
const researchForm = document.querySelector("#researchForm");
const researchInput = document.querySelector("#researchInput");
const smtpForm = document.querySelector("#smtpForm");
const smtpHost = document.querySelector("#smtpHost");
const smtpPort = document.querySelector("#smtpPort");
const smtpUsername = document.querySelector("#smtpUsername");
const smtpPassword = document.querySelector("#smtpPassword");
const smtpSender = document.querySelector("#smtpSender");
const smtpEncryption = document.querySelector("#smtpEncryption");
const smtpEnabled = document.querySelector("#smtpEnabled");
const smtpMessage = document.querySelector("#smtpMessage");
const testSmtpButton = document.querySelector("#testSmtpButton");

const ADMIN_PASSWORD = "Panel2026!";
const STORAGE_KEY = "panelYonetimiState";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const viewNames = {
  overviewView: "Genel Bakış",
  usersView: "Kullanıcılar",
  reportsView: "Raporlar",
  settingsView: "Ayarlar",
};

let currentUser = null;
let currentSessionIp = "";
let activeOverviewTopic = "users";
let state = loadState();

function loadState() {
  const fallback = getDefaultState();

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved) {
      saveState(fallback);
      return fallback;
    }

    const merged = {
      members: Array.isArray(saved.members) ? saved.members : fallback.members,
      loginLogs: Array.isArray(saved.loginLogs)
        ? saved.loginLogs
        : fallback.loginLogs,
      reports: Array.isArray(saved.reports) ? saved.reports : fallback.reports,
      mailLogs: Array.isArray(saved.mailLogs)
        ? saved.mailLogs
        : fallback.mailLogs,
      smtpSettings:
        saved.smtpSettings && typeof saved.smtpSettings === "object"
          ? { ...fallback.smtpSettings, ...saved.smtpSettings }
          : fallback.smtpSettings,
    };

    ensureAdmin(merged);
    saveState(merged);
    return merged;
  } catch (error) {
    saveState(fallback);
    return fallback;
  }
}

function getDefaultState() {
  const now = new Date();

  return {
    members: [
      {
        id: "admin",
        name: "admin",
        username: "admin",
        email: "admin@panel.local",
        password: ADMIN_PASSWORD,
        role: "Admin",
        locked: true,
        permissions: {
          users: true,
          reports: true,
          settings: true,
        },
      },
      {
        id: "member-demo-1",
        name: "Ayşe Demir",
        username: "ayse.demir",
        email: "ayse@ornek.com",
        password: "Uye2026!",
        role: "Üye",
        locked: false,
        permissions: {
          users: false,
          reports: true,
          settings: false,
        },
      },
    ],
    loginLogs: [
      {
        id: createId("login"),
        userName: "admin",
        time: new Date(now.getTime() - 1000 * 60 * 34).toISOString(),
        ip: "10.24.18.42",
      },
      {
        id: createId("login"),
        userName: "Ayşe Demir",
        time: new Date(now.getTime() - 1000 * 60 * 92).toISOString(),
        ip: "10.24.19.77",
      },
    ],
    reports: [
      {
        id: createId("report"),
        userName: "admin",
        action: "Kullanıcı izinlerini kontrol etti",
        research: "Yetki yönetimi",
        time: new Date(now.getTime() - 1000 * 60 * 18).toISOString(),
        ip: "10.24.18.42",
      },
      {
        id: createId("report"),
        userName: "Ayşe Demir",
        action: "Raporlar bölümünde arama yaptı",
        research: "Günlük işlem listesi",
        time: new Date(now.getTime() - 1000 * 60 * 74).toISOString(),
        ip: "10.24.19.77",
      },
    ],
    mailLogs: [
      {
        id: createId("mail"),
        to: "ayse@ornek.com",
        subject: "Panel kullanıcı bilgileri",
        userName: "Ayşe Demir",
        username: "ayse.demir",
        body: "Kullanıcı adı: ayse.demir\nŞifre: Uye2026!",
        time: new Date(now.getTime() - 1000 * 60 * 89).toISOString(),
        ip: "10.24.18.42",
        mode: "Demo",
      },
    ],
    smtpSettings: {
      enabled: false,
      host: "",
      port: "587",
      username: "",
      password: "",
      sender: "",
      encryption: "tls",
    },
  };
}

function ensureAdmin(targetState) {
  const admin = targetState.members.find((member) => member.id === "admin");

  if (!admin) {
    targetState.members.unshift(getDefaultState().members[0]);
    return;
  }

  admin.name = "admin";
  admin.username = "admin";
  admin.email = admin.email || "admin@panel.local";
  admin.password = admin.password || ADMIN_PASSWORD;
  admin.role = "Admin";
  admin.locked = true;
  admin.permissions = {
    users: true,
    reports: true,
    settings: true,
  };
}

function saveState(nextState = state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  } catch (error) {
    console.warn("Panel verileri tarayıcıda saklanamadı.", error);
  }
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function setStatus(element, message, type = "") {
  element.textContent = message;
  element.className = `status-message ${type}`.trim();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeLoginValue(value) {
  return value.trim().toLocaleLowerCase("tr-TR");
}

function createUsername(name, email) {
  const base =
    name
      .trim()
      .toLocaleLowerCase("tr-TR")
      .replaceAll("ı", "i")
      .replaceAll("ğ", "g")
      .replaceAll("ü", "u")
      .replaceAll("ş", "s")
      .replaceAll("ö", "o")
      .replaceAll("ç", "c")
      .replace(/[^a-z0-9]+/g, ".")
      .replace(/^\.+|\.+$/g, "") || email.split("@")[0];

  let username = base;
  let counter = 2;

  while (state.members.some((member) => member.username === username)) {
    username = `${base}.${counter}`;
    counter += 1;
  }

  return username;
}

function formatDate(value) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

function generateDemoIp() {
  const third = Math.floor(Math.random() * 120) + 10;
  const fourth = Math.floor(Math.random() * 180) + 20;
  return `10.24.${third}.${fourth}`;
}

function addReport(action, research = "", ip = currentSessionIp) {
  if (!currentUser) {
    return;
  }

  state.reports.unshift({
    id: createId("report"),
    userName: currentUser.name,
    action,
    research,
    time: new Date().toISOString(),
    ip: ip || generateDemoIp(),
  });

  state.reports = state.reports.slice(0, 100);
  saveState();
}

function sendMemberCredentialsEmail(member) {
  const mode = state.smtpSettings.enabled ? "SMTP" : "Demo";

  state.mailLogs.unshift({
    id: createId("mail"),
    to: member.email,
    subject: "Panel kullanıcı bilgileri",
    userName: member.name,
    username: member.username,
    body: `Kullanıcı adı: ${member.username}\nŞifre: ${member.password}`,
    time: new Date().toISOString(),
    ip: currentSessionIp || generateDemoIp(),
    mode,
  });

  state.mailLogs = state.mailLogs.slice(0, 100);
  addReport(`${member.name} için kullanıcı bilgileri mailini gönderdi`, member.email);

  return mode;
}

function canOpenView(viewId) {
  if (!currentUser || currentUser.locked || viewId === "overviewView") {
    return true;
  }

  const permissionMap = {
    usersView: "users",
    reportsView: "reports",
    settingsView: "settings",
  };

  const permission = permissionMap[viewId];
  return permission ? Boolean(currentUser.permissions?.[permission]) : true;
}

function findMember(loginValue, password) {
  const normalized = normalizeLoginValue(loginValue);

  return state.members.find((member) => {
    const possibleNames = [member.username, member.email, member.name].map(
      normalizeLoginValue
    );
    return possibleNames.includes(normalized) && member.password === password;
  });
}

function setBlurred(isBlurred) {
  appShell.classList.toggle("is-blurred", isBlurred);
  document.body.classList.toggle("modal-open", isBlurred);
}

function openResetDialog() {
  resetOverlay.hidden = false;
  setBlurred(true);
  setStatus(resetMessage, "");
  resetForm.reset();
  window.setTimeout(() => resetEmail.focus(), 60);
}

function closeResetDialog() {
  resetOverlay.hidden = true;
  setBlurred(false);
  forgotPassword.focus();
}

function openMemberDialog() {
  memberOverlay.hidden = false;
  setBlurred(true);
  setStatus(newMemberMessage, "");
  memberForm.reset();
  window.setTimeout(() => memberName.focus(), 60);
}

function closeMemberDialog() {
  memberOverlay.hidden = true;
  setBlurred(false);
  openMemberModal.focus();
}

function showView(viewId, shouldLog = true) {
  if (!viewNames[viewId]) {
    return;
  }

  if (!canOpenView(viewId)) {
    addReport(`${viewNames[viewId]} bölümüne erişim denedi`);
    window.alert("Bu bölüme erişim izniniz yok.");
    render();
    return;
  }

  document.querySelectorAll(".dashboard-view").forEach((view) => {
    view.hidden = view.id !== viewId;
    view.classList.toggle("active", view.id === viewId);
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.dataset.view === viewId);
  });

  viewTitle.textContent = viewNames[viewId];

  if (shouldLog && currentUser) {
    addReport(`${viewNames[viewId]} bölümünü açtı`);
  }

  render();
}

function render() {
  memberCount.textContent = state.members.length;
  loginCount.textContent = state.loginLogs.length;
  reportCount.textContent = state.reports.length;
  mailCount.textContent = state.mailLogs.length;
  renderOverviewDetail();
  renderRecentActivity();
  renderMembers();
  renderLoginLogs();
  renderReports();
  renderSmtpSettings();
}

function renderRecentActivity() {
  if (!state.reports.length) {
    recentActivityList.innerHTML =
      '<div class="activity-row"><span>Kayıt bulunamadı</span><time>-</time></div>';
    return;
  }

  recentActivityList.innerHTML = state.reports
    .slice(0, 5)
    .map(
      (report) => `
        <div class="activity-row">
          <span>${escapeHtml(report.userName)} - ${escapeHtml(report.action)}</span>
          <time>${formatDate(report.time)}</time>
        </div>
      `
    )
    .join("");
}

function renderMembers() {
  membersTable.innerHTML = state.members
    .map((member) => {
      const isLocked = member.locked ? "disabled" : "";

      return `
        <tr>
          <td>
            <input class="select-member" type="radio" name="selectedMember" value="${escapeHtml(
              member.id
            )}" ${member.locked ? "disabled" : ""} aria-label="${escapeHtml(
        member.name
      )} üyesini seç" />
          </td>
          <td>${escapeHtml(member.name)}</td>
          <td>${escapeHtml(member.email)}</td>
          <td>${escapeHtml(member.password)}</td>
          <td><span class="role-pill">${escapeHtml(member.role)}</span></td>
          ${renderPermissionToggle(member, "users", "Üye yönetimi", isLocked)}
          ${renderPermissionToggle(member, "reports", "Raporlar", isLocked)}
          ${renderPermissionToggle(member, "settings", "Ayarlar", isLocked)}
        </tr>
      `;
    })
    .join("");
}

function renderPermissionToggle(member, permission, label, isLocked) {
  const checked = member.permissions?.[permission] ? "checked" : "";

  return `
    <td>
      <label class="switch" title="${label}">
        <input
          type="checkbox"
          data-permission="${permission}"
          data-member-id="${escapeHtml(member.id)}"
          ${checked}
          ${isLocked}
          aria-label="${escapeHtml(member.name)} için ${label} izni"
        />
        <span class="switch-track"></span>
      </label>
    </td>
  `;
}

function renderLoginLogs() {
  loginLogsTable.innerHTML = state.loginLogs.length
    ? state.loginLogs
        .map(
          (log) => `
            <tr>
              <td>${escapeHtml(log.userName)}</td>
              <td>${formatDate(log.time)}</td>
              <td>${escapeHtml(log.ip)}</td>
            </tr>
          `
        )
        .join("")
    : '<tr><td colspan="3">Giriş kaydı bulunamadı.</td></tr>';
}

function renderReports() {
  reportsTable.innerHTML = state.reports.length
    ? state.reports
        .map(
          (report) => `
            <tr>
              <td>${escapeHtml(report.userName)}</td>
              <td>${escapeHtml(report.action)}</td>
              <td>${escapeHtml(report.research || "-")}</td>
              <td>${formatDate(report.time)}</td>
              <td>${escapeHtml(report.ip)}</td>
            </tr>
          `
        )
        .join("")
    : '<tr><td colspan="5">Rapor kaydı bulunamadı.</td></tr>';
}

function renderOverviewDetail() {
  overviewCards.forEach((card) => {
    card.classList.toggle("active", card.dataset.overviewTopic === activeOverviewTopic);
  });

  const latestLogin = state.loginLogs[0];
  const latestReport = state.reports[0];
  const latestMail = state.mailLogs[0];
  const openPermissionCount = state.members.reduce((total, member) => {
    return (
      total +
      Object.values(member.permissions || {}).filter(Boolean).length
    );
  }, 0);

  const details = {
    users: {
      title: "Üye Yönetimi",
      copy: "Panelde kayıtlı hesaplar, giriş bilgileri ve kullanıcı rolleri buradan takip edilir.",
      items: [
        ["Toplam üye", state.members.length],
        ["Admin hesabı", "Silinmeye karşı korumalı"],
        ["Son eklenen üye", state.members[state.members.length - 1]?.name || "-"],
      ],
    },
    permissions: {
      title: "İzin Yönetimi",
      copy: "Kullanıcıların kullanıcılar, raporlar ve ayarlar bölümlerine erişimi açılıp kapatılır.",
      items: [
        ["Açık izin", openPermissionCount],
        ["Korumalı izin", "Admin tüm yetkilere sahip"],
        ["Varsayılan üye izni", "Raporlar açık"],
      ],
    },
    reports: {
      title: "Raporlar",
      copy: "Kimin ne yaptığı, hangi bölümü açtığı ve hangi konuyu araştırdığı kayıt altında tutulur.",
      items: [
        ["Toplam rapor", state.reports.length],
        ["Son işlem", latestReport?.action || "-"],
        ["Son işlem zamanı", latestReport ? formatDate(latestReport.time) : "-"],
      ],
    },
    mail: {
      title: "Mail Bildirimleri",
      copy: "Yeni üyelere kullanıcı adı ve şifre bilgisi mail bildirimi olarak kaydedilir.",
      items: [
        ["SMTP durumu", state.smtpSettings.enabled ? "Aktif" : "Demo"],
        ["Son alıcı", latestMail?.to || "-"],
        ["Son kullanıcı adı", latestMail?.username || "-"],
      ],
    },
    security: {
      title: "Güvenlik",
      copy: "Admin parolası sabit tutulur, admin hesabı silinemez ve panel erişimleri izinlere göre kontrol edilir.",
      items: [
        ["Admin kullanıcı adı", "admin"],
        ["Admin parolası", ADMIN_PASSWORD],
        ["Şifre görünürlüğü", "Kullanıcılar tablosunda açık"],
      ],
    },
    sessions: {
      title: "Oturumlar",
      copy: "Siteye kimin, ne zaman ve hangi IP kaydıyla girdiği giriş kayıtlarında tutulur.",
      items: [
        ["Toplam giriş", state.loginLogs.length],
        ["Son giriş yapan", latestLogin?.userName || "-"],
        ["Son IP adresi", latestLogin?.ip || "-"],
      ],
    },
  };

  const detail = details[activeOverviewTopic] || details.users;

  overviewDetail.innerHTML = `
    <h2>${escapeHtml(detail.title)}</h2>
    <p>${escapeHtml(detail.copy)}</p>
    <div class="detail-list">
      ${detail.items
        .map(
          ([label, value]) => `
            <div class="detail-item">
              <span>${escapeHtml(label)}</span>
              <strong>${escapeHtml(value)}</strong>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function renderSmtpSettings() {
  const smtp = state.smtpSettings;

  smtpHost.value = smtp.host || "";
  smtpPort.value = smtp.port || "587";
  smtpUsername.value = smtp.username || "";
  smtpPassword.value = smtp.password || "";
  smtpSender.value = smtp.sender || "";
  smtpEncryption.value = smtp.encryption || "tls";
  smtpEnabled.checked = Boolean(smtp.enabled);
}

function getSmtpFormValues() {
  return {
    enabled: smtpEnabled.checked,
    host: smtpHost.value.trim(),
    port: smtpPort.value.trim(),
    username: smtpUsername.value.trim(),
    password: smtpPassword.value.trim(),
    sender: smtpSender.value.trim(),
    encryption: smtpEncryption.value,
  };
}

function validateSmtpSettings(smtp) {
  const portNumber = Number(smtp.port);

  if (!smtp.port || !Number.isInteger(portNumber) || portNumber < 1 || portNumber > 65535) {
    return "Geçerli bir SMTP portu yazın.";
  }

  if (smtp.sender && !emailPattern.test(smtp.sender)) {
    return "Geçerli bir gönderici mail adresi yazın.";
  }

  if (smtp.enabled) {
    if (!smtp.host || !smtp.username || !smtp.password || !smtp.sender) {
      return "SMTP aktifken host, kullanıcı adı, şifre ve gönderici mail zorunludur.";
    }
  }

  return "";
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const username = loginForm.username.value.trim();
  const password = loginForm.password.value.trim();

  if (!username || !password) {
    setStatus(loginMessage, "Kullanıcı adı ve şifre alanlarını doldurun.", "error");
    return;
  }

  const member = findMember(username, password);

  if (!member) {
    setStatus(loginMessage, "Kullanıcı adı veya şifre hatalı.", "error");
    return;
  }

  currentUser = member;
  currentSessionIp = generateDemoIp();

  state.loginLogs.unshift({
    id: createId("login"),
    userName: member.name,
    time: new Date().toISOString(),
    ip: currentSessionIp,
  });
  state.loginLogs = state.loginLogs.slice(0, 100);
  addReport("Panele giriş yaptı", "", currentSessionIp);
  saveState();

  setStatus(loginMessage, "Giriş başarılı. Panel açılıyor...", "success");

  window.setTimeout(() => {
    loginScreen.hidden = true;
    dashboard.hidden = false;
    showView("overviewView", false);
    dashboard.focus();
  }, 450);
});

forgotPassword.addEventListener("click", openResetDialog);
closeReset.addEventListener("click", closeResetDialog);

resetOverlay.addEventListener("click", (event) => {
  if (event.target === resetOverlay) {
    closeResetDialog();
  }
});

openMemberModal.addEventListener("click", openMemberDialog);
closeMemberModal.addEventListener("click", closeMemberDialog);

memberOverlay.addEventListener("click", (event) => {
  if (event.target === memberOverlay) {
    closeMemberDialog();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  if (!memberOverlay.hidden) {
    closeMemberDialog();
    return;
  }

  if (!resetOverlay.hidden) {
    closeResetDialog();
  }
});

resetForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = resetEmail.value.trim();

  if (!emailPattern.test(email)) {
    setStatus(resetMessage, "Geçerli bir e-posta adresi yazın.", "error");
    resetEmail.focus();
    return;
  }

  sendReset.disabled = true;
  sendReset.textContent = "Gönderiliyor...";
  setStatus(resetMessage, "");

  window.setTimeout(() => {
    sendReset.disabled = false;
    sendReset.textContent = "Gönder";
    const deliveryText = state.smtpSettings.enabled
      ? "SMTP ayarlarıyla"
      : "Demo olarak";
    setStatus(
      resetMessage,
      `Şifre sıfırlama maili ${deliveryText} ${email} adresine gönderildi.`,
      "success"
    );
  }, 900);
});

memberForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = memberName.value.trim();
  const password = memberPassword.value.trim();
  const email = memberEmail.value.trim();

  if (!name || !password || !email) {
    setStatus(newMemberMessage, "Ad, şifre ve mail alanlarını doldurun.", "error");
    return;
  }

  if (!emailPattern.test(email)) {
    setStatus(newMemberMessage, "Geçerli bir mail adresi yazın.", "error");
    return;
  }

  if (state.members.some((member) => normalizeLoginValue(member.email) === normalizeLoginValue(email))) {
    setStatus(newMemberMessage, "Bu mail adresiyle kayıtlı bir üye var.", "error");
    return;
  }

  const member = {
    id: createId("member"),
    name,
    username: createUsername(name, email),
    email,
    password,
    role: "Üye",
    locked: false,
    permissions: {
      users: false,
      reports: true,
      settings: false,
    },
  };

  state.members.push(member);
  addReport(`${name} adlı üyeyi ekledi`);
  const mailMode = sendMemberCredentialsEmail(member);
  saveState();
  render();
  setStatus(
    newMemberMessage,
    `Üye eklendi. Kullanıcı adı ve şifre maili ${mailMode} olarak gönderildi.`,
    "success"
  );
  setStatus(
    memberMessage,
    `${name} üyesi eklendi ve giriş bilgileri maille gönderildi.`,
    "success"
  );

  window.setTimeout(closeMemberDialog, 650);
});

deleteMemberButton.addEventListener("click", () => {
  const selected = document.querySelector('input[name="selectedMember"]:checked');

  if (!selected) {
    setStatus(memberMessage, "Silmek için bir üye seçin.", "error");
    return;
  }

  const member = state.members.find((item) => item.id === selected.value);

  if (!member || member.locked) {
    setStatus(memberMessage, "Admin hesabı silinemez.", "error");
    return;
  }

  if (currentUser?.id === member.id) {
    setStatus(memberMessage, "Kendi hesabınızı silemezsiniz.", "error");
    return;
  }

  if (!window.confirm(`${member.name} üyesini silmek istiyor musunuz?`)) {
    return;
  }

  state.members = state.members.filter((item) => item.id !== member.id);
  addReport(`${member.name} adlı üyeyi sildi`);
  saveState();
  render();
  setStatus(memberMessage, `${member.name} üyesi silindi.`, "success");
});

membersTable.addEventListener("change", (event) => {
  const toggle = event.target.closest("[data-permission]");

  if (!toggle) {
    return;
  }

  const member = state.members.find((item) => item.id === toggle.dataset.memberId);

  if (!member || member.locked) {
    return;
  }

  member.permissions[toggle.dataset.permission] = toggle.checked;
  addReport(
    `${member.name} için ${toggle.dataset.permission} iznini ${
      toggle.checked ? "açtı" : "kapattı"
    }`
  );
  saveState();
  render();
  setStatus(memberMessage, "İzin güncellendi.", "success");
});

researchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const research = researchInput.value.trim();

  if (!research) {
    setStatus(reportMessage, "Araştırma konusu yazın.", "error");
    researchInput.focus();
    return;
  }

  addReport("Raporlar bölümünde arama yaptı", research);
  saveState();
  render();
  setStatus(reportMessage, `"${research}" araştırması kaydedildi.`, "success");
  researchForm.reset();
});

overviewCards.forEach((card) => {
  card.addEventListener("click", () => {
    activeOverviewTopic = card.dataset.overviewTopic;
    addReport(`${card.querySelector("strong").textContent} genel bakış bilgisini inceledi`);
    render();
  });
});

smtpForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const nextSmtpSettings = getSmtpFormValues();
  const validationMessage = validateSmtpSettings(nextSmtpSettings);

  if (validationMessage) {
    setStatus(smtpMessage, validationMessage, "error");
    return;
  }

  state.smtpSettings = nextSmtpSettings;
  addReport("SMTP ayarlarını kaydetti");
  saveState();
  render();
  setStatus(smtpMessage, "SMTP ayarları kaydedildi.", "success");
});

testSmtpButton.addEventListener("click", () => {
  const nextSmtpSettings = getSmtpFormValues();
  const validationMessage = validateSmtpSettings({
    ...nextSmtpSettings,
    enabled: true,
  });

  if (validationMessage) {
    setStatus(smtpMessage, validationMessage, "error");
    return;
  }

  state.smtpSettings = nextSmtpSettings;
  addReport("SMTP bağlantı testini çalıştırdı");
  saveState();
  render();
  setStatus(smtpMessage, "SMTP test maili hazırlandı.", "success");
});

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showView(link.dataset.view);
  });
});

logoutButton.addEventListener("click", () => {
  addReport("Panelden çıkış yaptı");
  saveState();
  currentUser = null;
  currentSessionIp = "";
  dashboard.hidden = true;
  loginScreen.hidden = false;
  loginForm.reset();
  setStatus(loginMessage, "");
  loginForm.username.focus();
});

render();
