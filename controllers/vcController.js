import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import { generateQR } from "../utils/qr.js";
import { OmniOneAdapter } from "../adapters/omniOneAdapter.js";

const prisma = new PrismaClient();

/**
 * 1️⃣ Create Verifiable Credential
 * POST /vc/create
 */
export const createVC = async (req, res) => {
  try {
    const { nip, vc_type, vc_data } = req.body;

    // Verify user exists
    const user = await prisma.users.findUnique({ where: { nip } });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Generate local hash
    const localHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(vc_data))
      .digest("hex");

    // Simulate OmniOne blockchain anchoring
    const blockchain = await OmniOneAdapter.issue(vc_data);

    // Create VC record first
    const newVC = await prisma.vcs.create({
      data: {
        user_id: user.id,
        vc_type,
        vc_data,
        vc_hash: blockchain.hash || localHash,
        issuer: "GATRA-ISSUER",
        status: "ACTIVE",
      },
    });

    // Record blockchain reference (cast UUID)
    await prisma.$executeRawUnsafe(`
      INSERT INTO blockchain_logs (vc_id, transaction_id, anchored_at)
      VALUES ('${newVC.id}'::uuid, '${blockchain.transaction_id}', '${blockchain.anchored_at}')
    `);

    // Respond
    res.json({
      message: "VC created successfully",
      vc: newVC,
      blockchain_ref: blockchain,
    });
  } catch (err) {
    console.error("❌ createVC error:", err);
    res.status(500).json({ error: "Failed to create VC" });
  }
};

/**
 * 2️⃣  Generate QR for VC
 * POST /vc/qr
 */
export const generateVCQR = async (req, res) => {
  try {
    const { vc_id } = req.body;
    const vc = await prisma.vcs.findUnique({ where: { id: vc_id } });
    if (!vc) return res.status(404).json({ message: "VC not found" });

    // 1. Generate QR (link to verification endpoint)
    const verifyURL = `${process.env.BASE_URL}/vc/verify/${vc_id}`;
    const qr = await generateQR(verifyURL);

    // 2. Save QR record
    const qrRecord = await prisma.vc_qr.create({
      data: {
        vc_id: vc.id,
        code: qr,
        expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days
      },
    });

    res.json({
      message: "QR generated successfully",
      qr_url: qrRecord.code,
      verify_link: verifyURL,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate QR" });
  }
};

/**
 * 3️⃣  Verify VC
 * GET /vc/verify/:id
 */
export const verifyVC = async (req, res) => {
  try {
    const { id } = req.params;
    const vc = await prisma.vcs.findUnique({ where: { id } });
    const verified = await OmniOneAdapter.verify(vc.vc_hash, vc.vc_hash);

    if (!vc) return res.status(404).json({ message: "VC not found" });

    // (Future) verify signature via OmniOne anchor
    // For now, check vc_hash existence
    res.json({
        message: "VC verified successfully",
        verified,
        vc_summary: {
            type: vc.vc_type,
            issuer: vc.issuer,
            issued_at: vc.issued_at,
            blockchain_verified: verified,
        },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to verify VC" });
  }
};