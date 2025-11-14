/**
 * WebAuthn (Biometric Authentication) Utility
 * Handles passwordless authentication using Web Authentication API
 */

export interface WebAuthnCredential {
  id: string;
  publicKey: string;
  counter: number;
}

/**
 * Check if WebAuthn is supported in the browser
 */
export const isWebAuthnSupported = (): boolean => {
  return (
    typeof window !== "undefined" &&
    typeof window.PublicKeyCredential !== "undefined"
  );
};

/**
 * Register a new WebAuthn credential
 * @param username - Username for the credential
 * @returns Credential ID and public key
 */
export const registerWebAuthn = async (
  username: string
): Promise<WebAuthnCredential> => {
  if (!isWebAuthnSupported()) {
    throw new Error("WebAuthn is not supported in this browser");
  }

  try {
    // Generate a challenge (in production, get this from your server)
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);

    // Create credential
    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: "LifeChain",
          id: window.location.hostname,
        },
        user: {
          id: new TextEncoder().encode(username),
          name: username,
          displayName: username,
        },
        pubKeyCredParams: [
          { alg: -7, type: "public-key" }, // ES256
          { alg: -257, type: "public-key" }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform", // Use platform authenticator (biometric)
          userVerification: "required",
        },
        timeout: 60000,
        attestation: "direct",
      },
    })) as PublicKeyCredential;

    if (!credential || !credential.response) {
      throw new Error("Failed to create credential");
    }

    const response = credential.response as AuthenticatorAttestationResponse;

    // Extract credential ID and public key
    const credentialId = Array.from(new Uint8Array(credential.rawId))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    const publicKey = Array.from(new Uint8Array(response.getPublicKey() || []))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    return {
      id: credentialId,
      publicKey,
      counter: 0,
    };
  } catch (error: any) {
    console.error("WebAuthn registration error:", error);
    throw new Error(error.message || "Failed to register biometric credential");
  }
};

/**
 * Authenticate using WebAuthn credential
 * @param credentialId - Previously registered credential ID
 * @returns Authentication result
 */
export const authenticateWebAuthn = async (
  credentialId: string
): Promise<boolean> => {
  if (!isWebAuthnSupported()) {
    throw new Error("WebAuthn is not supported in this browser");
  }

  try {
    // Generate a challenge (in production, get this from your server)
    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);

    // Convert credential ID back to ArrayBuffer
    const credentialIdBuffer = new Uint8Array(
      credentialId.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))
    ).buffer;

    // Get credential
    const assertion = (await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            id: credentialIdBuffer,
            type: "public-key",
            transports: ["internal", "usb", "nfc", "ble"],
          },
        ],
        timeout: 60000,
        userVerification: "required",
      },
    })) as PublicKeyCredential;

    if (!assertion || !assertion.response) {
      return false;
    }

    // In production, verify the assertion signature on your server
    // For now, we'll just check if we got a valid response
    return true;
  } catch (error: any) {
    console.error("WebAuthn authentication error:", error);
    if (error.name === "NotAllowedError") {
      throw new Error("Biometric authentication was cancelled or failed");
    }
    return false;
  }
};

/**
 * Check if user has registered WebAuthn credentials
 */
export const hasWebAuthnCredential = (): boolean => {
  const stored = localStorage.getItem("webauthn_credential_id");
  return !!stored;
};

/**
 * Store WebAuthn credential in localStorage
 * Note: In production, store this securely on your server
 */
export const storeWebAuthnCredential = (credential: WebAuthnCredential): void => {
  localStorage.setItem("webauthn_credential_id", credential.id);
  localStorage.setItem("webauthn_credential", JSON.stringify(credential));
};

/**
 * Get stored WebAuthn credential
 */
export const getStoredWebAuthnCredential = (): WebAuthnCredential | null => {
  const stored = localStorage.getItem("webauthn_credential");
  if (!stored) return null;

  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

