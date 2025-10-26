import crypto from "crypto";

/**
 * Mocked OmniOne Adapter.
 * Later replaced by the official OmniOne SDK methods.
 */
export const OmniOneAdapter = {
  /**
   * Issue VC on OmniOne (mock)
   * @param {Object} vcData - JSON object of the VC
   * @returns {Object} - Mocked blockchain response
   */
  async issue(vcData) {
    // 1️⃣ Hash VC data
    const hash = crypto
      .createHash("sha256")
      .update(JSON.stringify(vcData))
      .digest("hex");

    // 2️⃣ Simulate blockchain anchor response
    return {
      anchored: true,
      transaction_id: `TX-${Math.random().toString(36).substring(2, 10)}`,
      hash,
      anchored_at: new Date().toISOString(),
    };
  },

  /**
   * Verify VC integrity (mock)
   */
  async verify(vcHash, storedHash) {
    // In future, OmniOne.verify(hash) will be used.
    return vcHash === storedHash;
  },
};

// // BAGIAN 1
// // OLD
// const hash = crypto.createHash("sha256").update(JSON.stringify(vcData)).digest("hex");

// // NEW (example)
// const result = await OmniOne.issue(vcData);
// return { anchored: true, transaction_id: result.txId, hash: result.hash, anchored_at: result.timestamp };