const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, FieldValue } = require("firebase-admin/firestore");

initializeApp();
const db = getFirestore();
const auth = getAuth();

function requireAdmin(request) {
  if (!request.auth || request.auth.token.role !== "admin") {
    throw new HttpsError("permission-denied", "Bu işlem yalnızca yöneticiler tarafından yapılabilir.");
  }
}

function cleanText(value, max = 120) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function writeAudit(actor, action, target, details = {}) {
  await db.collection("auditLogs").add({
    actorUid: actor.uid,
    actorEmail: actor.token.email || "",
    action,
    target: cleanText(target, 180),
    details,
    createdAt: FieldValue.serverTimestamp()
  });
}

exports.createManagedUser = onCall({ region: "europe-west1", enforceAppCheck: false }, async (request) => {
  requireAdmin(request);
  const name = cleanText(request.data?.displayName, 100);
  const email = cleanText(request.data?.email, 254).toLowerCase();
  const password = typeof request.data?.temporaryPassword === "string" ? request.data.temporaryPassword : "";
  const role = cleanText(request.data?.role, 20);
  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10 || !["doctor", "staff"].includes(role)) {
    throw new HttpsError("invalid-argument", "Ad soyad, geçerli e-posta, en az 10 karakterli geçici şifre ve Doktor/Personel rolü gereklidir.");
  }

  let user;
  try {
    user = await auth.createUser({ displayName: name, email, password, disabled: false });
    await auth.setCustomUserClaims(user.uid, { role });
    await db.doc("users/" + user.uid).set({
      uid: user.uid, displayName: name, email, role, active: true,
      createdAt: FieldValue.serverTimestamp(), createdBy: request.auth.uid
    });
    await writeAudit(request.auth, "user.created", user.uid, { email, role, displayName: name });
    return { uid: user.uid, email, role };
  } catch (error) {
    if (user) {
      try { await auth.deleteUser(user.uid); } catch (_) {}
    }
    if (error instanceof HttpsError) throw error;
    throw new HttpsError("internal", "Kullanıcı oluşturulamadı. E-posta daha önce kullanılmış olabilir.");
  }
});

exports.setManagedUserStatus = onCall({ region: "europe-west1" }, async (request) => {
  requireAdmin(request);
  const uid = cleanText(request.data?.uid, 128);
  const active = request.data?.active;
  if (!uid || typeof active !== "boolean" || uid === request.auth.uid) {
    throw new HttpsError("invalid-argument", "Geçerli kullanıcı ve durum bilgisi gerekli. Kendi hesabınızı buradan kapatamazsınız.");
  }
  const user = await auth.getUser(uid);
  const claims = user.customClaims || {};
  if (claims.role === "admin") throw new HttpsError("failed-precondition", "Yönetici hesabı bu ekrandan devre dışı bırakılamaz.");
  await auth.updateUser(uid, { disabled: !active });
  await db.doc("users/" + uid).set({ active, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  await writeAudit(request.auth, active ? "user.enabled" : "user.disabled", uid, { email: user.email || "" });
  return { uid, active };
});

exports.recordAuditEvent = onCall({ region: "europe-west1" }, async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Giriş yapmanız gerekiyor.");
  const action = cleanText(request.data?.action, 80);
  const target = cleanText(request.data?.target, 180);
  const allowed = new Set([
    "patient.created", "patient.updated", "patient.deleted",
    "quote.created", "quote.updated", "quote.deleted",
    "payment.created", "catalog.updated", "companyFile.uploaded",
    "companyFile.deleted", "login"
  ]);
  if (!allowed.has(action)) throw new HttpsError("invalid-argument", "Geçersiz işlem türü.");
  const profile = await db.doc("users/" + request.auth.uid).get();
  if (!profile.exists || profile.data().active !== true) throw new HttpsError("permission-denied", "Aktif kullanıcı profili bulunamadı.");
  await writeAudit(request.auth, action, target, {
    summary: cleanText(request.data?.summary, 300),
    role: request.auth.token.role || "unknown"
  });
  return { recorded: true };
});
