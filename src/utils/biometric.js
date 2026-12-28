// fingerprint / face unlock with the phone's or laptop's own screen lock (WebAuthn).
// It is a quick way to open the lock screen, the PIN always works too.
const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const challenge = () => crypto.getRandomValues(new Uint8Array(32));
const key = (userId) => `bio:${userId}`;

// not in the desktop .exe (Electron), there is no fingerprint dialog there
export const biometricSupported = async () => {
  if (!window.isSecureContext || !window.PublicKeyCredential) return false;
  if (window.location.protocol === "file:" || /Electron/i.test(navigator.userAgent)) return false;
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
};

// on / off is remembered per device and per account
export const biometricEnabled = (userId) => !!localStorage.getItem(key(userId));

export const disableBiometric = (userId) => localStorage.removeItem(key(userId));

// asks the device to verify the fingerprint once, and remembers the credential
export const enableBiometric = async (user) => {
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: challenge(),
      rp: { name: "ExpenseTracker" },
      user: { id: new TextEncoder().encode(user._id), name: user.email, displayName: user.userName },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" },
      timeout: 60000,
    },
  });
  localStorage.setItem(key(user._id), toB64(cred.rawId));
};

// resolves when the fingerprint matched, throws when cancelled or failed
export const unlockWithBiometric = async (userId) => {
  const id = localStorage.getItem(key(userId));
  if (!id) throw new Error("Fingerprint is not set up on this device");
  await navigator.credentials.get({
    publicKey: {
      challenge: challenge(),
      allowCredentials: [{ type: "public-key", id: fromB64(id), transports: ["internal"] }],
      userVerification: "required",
      timeout: 60000,
    },
  });
};
