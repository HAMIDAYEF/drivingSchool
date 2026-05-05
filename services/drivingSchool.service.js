import prisma from "../lib/prisma.js";

const DRIVING_SCHOOL_INCLUDE = {
  admins: {
    select: { id: true, firstName: true, lastName: true, email: true ,phone: true}
  },

};

// ======================
// GET ALL
// ======================
export const getAllDrivingSchools = async () => {
  return await prisma.drivingSchool.findMany({
    include: DRIVING_SCHOOL_INCLUDE,
    orderBy: { createdAt: "desc" }
  });
};

// ======================
// GET ONE
// ======================
export const getDrivingSchoolById = async (id) => {
  if (!id || isNaN(id)) throw new Error("INVALID_ID");

  return await prisma.drivingSchool.findUnique({
    where: { id: Number(id) },
    include: DRIVING_SCHOOL_INCLUDE
  });
};

// ======================
// UPDATE
// ======================
export const updateDrivingSchool = async (id, data) => {
  const updateData = {};

  if (data.name) {
    updateData.name = data.name;
  }

  if (data.logo !== undefined) {
    updateData.logo = data.logo;
  }

  if (data.address !== undefined) {
    updateData.address = data.address;
  }

  if (data.phone !== undefined) {
    updateData.phone = data.phone;
  }

  if (data.email !== undefined) {
    updateData.email = data.email;
  }

  if (data.description !== undefined) {
    updateData.description = data.description;
  }

  if (Object.keys(updateData).length === 0) {
    throw new Error("NO_DATA_TO_UPDATE");
  }

  return await prisma.drivingSchool.update({
    where: { id: Number(id) },
    data: updateData,
    include: DRIVING_SCHOOL_INCLUDE
  });
};