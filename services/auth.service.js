// FILE: auth.service.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";

// Fonction interne pour générer le token (sans role)
const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

// Fonction interne pour chercher l'utilisateur dans les 3 tables
// ✅ CHANGEMENT : PLUS DE "role" DU TOUT (ni attaché, ni séparé)
const findUserByEmail = async (email) => {
  // 1. Chercher dans Admin
  const admin = await prisma.admin.findFirst({ where: { email } });
  if (admin) return admin;

  // 2. Chercher dans Instructor
  const instructor = await prisma.instructor.findFirst({ where: { email } });
  if (instructor) return instructor;

  // 3. Chercher dans Candidate
  const candidate = await prisma.candidate.findFirst({ where: { email } });
  if (candidate) return candidate;

  return null;
};

// --- EXPORTS POUR LE CONTROLLER ---

export const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new Error("INVALID_email");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error("mafihach");
  }

  // Token toujours sans role (généralisé)
  const token = generateToken({
    id: user.id,
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone : user.phone, 
      role: user.role,
    },
  };
};

// getConnectedUserProfile déjà généralisé (inchangé)
export const getConnectedUserProfile = async (userId) => {
  const admin = await prisma.admin.findFirst({
    where: { id: userId },
    select: { id: true, email: true, role :true , firstName: true, lastName: true  ,phone : true},
  });
  if (admin) return admin;

  const instructor = await prisma.instructor.findFirst({
    where: { id: userId },
    select: { id: true, email: true, firstName: true, lastName: true },
  });
  if (instructor) return instructor;

  const candidate = await prisma.candidate.findFirst({
    where: { id: userId },
    select: { id: true, email: true, firstName: true, lastName: true },
  });
  if (candidate) return candidate;

  return null;
};

const hash = await bcrypt.hash("password123", 10);
console.log(hash);