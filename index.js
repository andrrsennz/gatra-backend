import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

dotenv.config();
const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

import authRoutes from "./routes/authRoutes.js";
app.use("/auth", authRoutes);

import vcRoutes from "./routes/vcRoutes.js";
app.use("/vc", vcRoutes);

// test endpoint
app.get("/", (req, res) => {
  res.send("GATRA Backend is running!");
});

// test database
app.get("/dummy-asn", async (req, res) => {
  const data = await prisma.$queryRaw`SELECT * FROM dummy_inagov_records LIMIT 3`;
  res.json(data);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));