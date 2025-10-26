import { PrismaClient } from "@prisma/client";
import { hashPIN, verifyPIN } from "../utils/hash.js";
import { generateToken } from "../utils/token.js";

const prisma = new PrismaClient();

// 1️⃣ Register ASN
export const registerASN = async (req, res) => {
  try {
    const { nama, nip, asal_instansi, jabatan, golongan, pangkat, nik, tanggal_lahir } = req.body;

    // Check in dummy_inagov_records
    const record = await prisma.$queryRaw`
      SELECT * FROM dummy_inagov_records 
      WHERE nip = ${nip} AND nama = ${nama} 
        AND asal_instansi = ${asal_instansi}
        AND jabatan = ${jabatan}
        AND golongan = ${golongan}
        AND pangkat = ${pangkat}
        AND nik = ${nik}
        AND tanggal_lahir = ${tanggal_lahir}::date
    `;

    if (record.length === 0) {
      return res.status(404).json({ message: "Data ASN tidak ditemukan di INAGOV." });
    }

    // Create user & ASN profile
    const newUser = await prisma.users.create({
      data: {
        nip,
        role: "ASN",
        asn_profiles: {
          create: {
            nama,
            asal_instansi,
            jabatan,
            golongan,
            pangkat,
            nik,
            tanggal_lahir: new Date(tanggal_lahir),
            status_verifikasi: "VERIFIED",
          },
        },
      },
      include: { asn_profiles: true },
    });

    res.json({ message: "Registrasi ASN berhasil", user: newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Terjadi kesalahan server." });
  }
};

// 2️⃣ Set PIN
export const setPIN = async (req, res) => {
  try {
    const { nip, pin } = req.body;
    const user = await prisma.users.findUnique({ where: { nip } });

    if (!user) return res.status(404).json({ message: "User tidak ditemukan." });

    const hashed = await hashPIN(pin);
    await prisma.users.update({
      where: { nip },
      data: { pin_hash: hashed },
    });

    res.json({ message: "PIN berhasil disetel." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Gagal menyetel PIN." });
  }
};

// 3️⃣ Login
export const login = async (req, res) => {
  try {
    const { nip, pin } = req.body;
    const user = await prisma.users.findUnique({ where: { nip } });

    if (!user || !user.pin_hash)
      return res.status(401).json({ message: "NIP atau PIN salah." });

    const match = await verifyPIN(pin, user.pin_hash);
    if (!match)
      return res.status(401).json({ message: "NIP atau PIN salah." });

    const token = generateToken(user);
    res.json({ message: "Login berhasil.", token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Gagal login." });
  }
};