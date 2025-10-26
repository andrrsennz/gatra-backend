import QRCode from "qrcode";

/**
 * Generate QR from text (URL or VC_ID)
 */
export const generateQR = async (text) => {
  try {
    const dataURL = await QRCode.toDataURL(text, { width: 300 });
    return dataURL;
  } catch (err) {
    console.error("QR generation error:", err);
    throw err;
  }
};