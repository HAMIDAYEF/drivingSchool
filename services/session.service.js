import prisma from "../lib/prisma.js";

const SESSION_INCLUDE = {
  candidate: {
    select: { id: true,
    firstName: true,
    lastName: true,
    }
  },
  instructor: {
    select: { id: true, firstName: true, lastName: true }
  }
};

// ======================
// GET ALL
// ======================
export const getAllSessions = async (filters = {}) => {
  const { startDate, endDate  , instructorId } = filters;
  
  let where = {};
 if (instructorId) {
    where.instructorId = Number(instructorId); 
  }
  // Si des dates sont fournies, on filtre la plage horaire
  if (startDate && endDate) {
    where.startTime = {
      gte: new Date(startDate), // Plus grand ou égal au début
      lte: new Date(endDate)    // Plus petit ou égal à la fin
    };
  }

  return await prisma.session.findMany({
    where: where, // On applique l'objet de filtrage ici
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" }
  });
};

// ======================
// GET ALL SESSIONS TODAY (Globale)
// ======================
export const getTodaySessions = async () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0); // Début de journée

  const end = new Date();
  end.setHours(23, 59, 59, 999); // Fin de journée

  return await prisma.session.findMany({
    where: {
      startTime: {
        gte: start, // Plus grand ou égal au début de journée
        lte: end    // Plus petit ou égal à la fin de journée
      }
    },
    include: SESSION_INCLUDE, // Inclut automatiquement candidat et moniteur[cite: 6]
    orderBy: { startTime: "asc" } // Trie par heure[cite: 6]
  });
};
export const getSessionById = async (id) => {
  if (!id || isNaN(id)) throw new Error("INVALID_ID");

  return await prisma.session.findUnique({
    where: { id: Number(id) },
    include: SESSION_INCLUDE
  });
};

// ======================
// GET by instructor
// ======================
export const getSessionsByInstructor = async (instructorId) => {
  return await prisma.session.findMany({
    where: { instructorId: Number(instructorId) }, // ✅ FIXED
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" } // ✅ FIXED
  });
};

// ======================
// GET by candidate
// ======================
export const getSessionsByCandidate = async (candidateId) => {
  return await prisma.session.findMany({
    where: { candidateId: Number(candidateId) }, // ✅ FIXED
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" } // ✅ FIXED
  });
};

// ======================
// CREATE
// ======================
export const createSession = async (data) => {
  const { startTime, endTime, candidateId, instructorId, typeSession, status } = data;

  // ✅ Convert ONLY here
  const start = new Date(startTime);
  const end = new Date(endTime);

  console.log("FINAL DATE OBJECTS:", start, end);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new Error("INVALID_DATE");
  }

  if (end <= start) {
    throw new Error("INVALID_TIME_RANGE");
  }

  return await prisma.session.create({
    data: {
      candidateId: Number(candidateId),
      instructorId: Number(instructorId),
      startTime: start, // ✅ Prisma-safe
      endTime: end,
      typeSession: typeSession || "Conduite",
      status: status || "Planifiée",
    },
    include: SESSION_INCLUDE
  });
};
// ======================
// UPDATE
// ======================
export const updateSession = async (id, data) => {
  const updateData = {};

  if (data.start_time) {
    const d = new Date(data.start_time);
    if (isNaN(d.getTime())) throw new Error("INVALID_START_TIME");
    updateData.startTime = d; // ✅ FIXED
  }

  if (data.end_time) {
    const d = new Date(data.end_time);
    if (isNaN(d.getTime())) throw new Error("INVALID_END_TIME");
    updateData.endTime = d; // ✅ FIXED
  }

  if (data.candidate_id != null) {
    updateData.candidateId = Number(data.candidate_id); // ✅ FIXED
  }

  if (data.instructor_id != null) {
    updateData.instructorId = Number(data.instructor_id); // ✅ FIXED
  }

  if (data.type_session) {
    updateData.typeSession = data.type_session; // ✅ FIXED
  }

  if (data.status) {
    updateData.status = data.status;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_DATA_TO_UPDATE");
  }

  return await prisma.session.update({
    where: { id: Number(id) },
    data: updateData,
    include: SESSION_INCLUDE
  });
};

// ======================
// DELETE
// ======================
export const deleteSession = async (id) => {
  return await prisma.session.delete({
    where: { id: Number(id) }
  });
};

// ======================
// GET TODAY (IMPORTANT)
// ======================
export const getTodaySessionsByInstructor = async (instructorId) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date();
  end.setHours(23, 59, 59, 999);

  return await prisma.session.findMany({
    where: {
      instructorId: Number(instructorId), // ✅ FIXED
      startTime: {                       // ✅ FIXED
        gte: start,
        lte: end
      }
    },
    include: SESSION_INCLUDE,
    orderBy: { startTime: "asc" } // ✅ FIXED
  });
};

