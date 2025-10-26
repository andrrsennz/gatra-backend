import bcrypt from "bcryptjs";

export const hashPIN = async (pin) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(pin, salt);
};

export const verifyPIN = async (pin, hash) => {
  return bcrypt.compare(pin, hash);
};