// Run only from a trusted administrator workstation after creating the first Auth user.
// Usage: node scripts/set-admin.js <firebase-auth-uid> <display-name> <email>
const { initializeApp, applicationDefault } = require("../functions/node_modules/firebase-admin/app");
const { getAuth } = require("../functions/node_modules/firebase-admin/auth");
const { getFirestore, FieldValue } = require("../functions/node_modules/firebase-admin/firestore");

const [uid, displayName, email] = process.argv.slice(2);
if (!uid || !displayName || !email) {
  console.error("Usage: node scripts/set-admin.js <uid> <display-name> <email>");
  process.exit(1);
}
initializeApp({ credential: applicationDefault(), projectId: "oraldent-b593e" });
(async () => {
  const user = await getAuth().getUser(uid);
  if ((user.email || "").toLowerCase() !== email.toLowerCase()) {
    throw new Error("UID ile e-posta eşleşmiyor; işlem durduruldu.");
  }
  await getAuth().setCustomUserClaims(uid, { ...(user.customClaims || {}), role: "admin" });
  await getFirestore().doc("users/" + uid).set({
    uid, displayName, email, role: "admin", active: true,
    createdAt: FieldValue.serverTimestamp(), bootstrapped: true
  }, { merge: true });
  console.log("Admin role assigned. Sign out and sign in again to refresh the ID token.");
})().catch((e) => { console.error(e); process.exit(1); });
