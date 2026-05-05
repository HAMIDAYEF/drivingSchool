import prisma from "../lib/prisma.js";

// ========================
// ADMIN / GENERAL FUNCTIONS
// ========================

// Get ALL schedules
export const getAllSchedules = async () => {
  return await prisma.instructorSchedule.findMany({
    include: {
      instructor: {
        select: { 
          id: true, 
          firstName: true, 
          lastName: true 
        }
      }
    },
    orderBy: { startTime: "asc" }
  });
};

export const getSchedulesByInstructor = async (instructorId, startOfWeek) => {
  try {
    // 1. Définir proprement la plage de dates (Samedi à Vendredi)[cite: 5]
    const start = new Date(startOfWeek);
    start.setHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setDate(end.getDate() + 6); // +6 jours pour arriver au vendredi[cite: 5]
    end.setHours(23, 59, 59, 999);

    // 2. Requête Prisma sur le champ réel de ta base : scheduleDate
    const schedules = await prisma.instructorSchedule.findMany({
      where: { 
        instructorId: Number(instructorId),
        scheduleDate: { 
          gte: start,
          lte: end
        }
      },
      include: {
        instructor: { select: { id: true, firstName: true, lastName: true } }
      },
      orderBy: { startTime: "asc" }
    });

    return schedules;
  } catch (error) {
    console.error("Erreur dans getSchedulesByInstructor:", error);
    throw error;
  }
};

// Create a new schedule (time slot)
export const createSchedule = async (data) => {
  // Plus besoin de new Date() car startTime/endTime sont des Strings "HH:mm"
  const { startTime, endTime, typeWork, scheduleDay, instructorId, isAvailable } = data;

  if (!startTime || !endTime) {
    throw new Error("MISSING_TIME_DATA");
  }

  // Vérification basique de conflit (optionnel selon ta logique)
  const conflict = await prisma.instructorSchedule.findFirst({
    where: {
      instructorId: Number(instructorId),
      scheduleDay: Number(scheduleDay),
      AND: [
        { startTime: { lt: endTime } },
        { endTime: { gt: startTime } },
      ],
    },
  });

  if (conflict) {
    throw new Error("TIME_SLOT_CONFLICT");
  }

  return await prisma.instructorSchedule.create({
    data: {
      scheduleDay: Number(scheduleDay),
      startTime: startTime, // ex: "08:00"
      endTime: endTime,     // ex: "09:00"
      typeWork: typeWork,   // Ajout du champ typeWork
      isAvailable: isAvailable ?? true,
      instructorId: Number(instructorId),
    },
    include: {
      instructor: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
};

// Update a schedule
export const updateSchedule = async (id, data) => {
  const updateData = {};

  // On mappe directement les strings sans transformation Date
  if (data.startTime) updateData.startTime = data.startTime;
  if (data.endTime) updateData.endTime = data.endTime;
  if (data.scheduleDay !== undefined) updateData.scheduleDay = Number(data.scheduleDay);
  if (data.typeWork) updateData.typeWork = data.typeWork; // Ajout du champ typeWork
  if (data.isAvailable !== undefined) updateData.isAvailable = data.isAvailable;

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_DATA_TO_UPDATE");
  }

  return await prisma.instructorSchedule.update({
    where: { id: Number(id) },
    data: updateData,
    include: {
      instructor: {
        select: { id: true, firstName: true, lastName: true }
      }
    }
  });
};

// Delete a schedule
export const deleteSchedule = async (id) => {
  return await prisma.instructorSchedule.delete({
    where: { id: Number(id) }
  });
};

// ========================
// REPLACEMENT / BULK UPDATE (Pour ton bouton "Enregistrer tout")
// ========================

export const updateAllInstructorSchedules = async (instructorId, schedules) => {
  const id = Number(instructorId);

  return await prisma.$transaction(async (tx) => {
    // Supprimer tous les créneaux existants pour ce moniteur (ou filtrer par date si besoin)
    await tx.instructorSchedule.deleteMany({
      where: { instructorId: id }
    });

    if (schedules && schedules.length > 0) {
      return await tx.instructorSchedule.createMany({
        data: schedules.map(slot => ({
          startTime: slot.startTime,
          endTime: slot.endTime,
          scheduleDay: Number(slot.scheduleDay),
          scheduleDate: new Date(slot.scheduleDate), // Convertit la string du front en Date JS
          typeWork: slot.typeWork || 'conduite',
          instructorId: id,
          isAvailable: slot.isAvailable ?? true
        }))
      });
    }
    return { count: 0 };
  });
};