// FILE: drivingSchool.controller.js
import {
  getAllDrivingSchools,
  getDrivingSchoolById,
  updateDrivingSchool,
} from "../services/drivingSchool.service.js";

export const getDrivingSchools = async (req, res) => {
  try {
    const drivingSchools = await getAllDrivingSchools();

    return res.status(200).json(drivingSchools);
  } catch (error) {
    console.error("GET DRIVING SCHOOLS ERROR =>", error);
    return res.status(500).json({
      message: "Error fetching driving schools",
      error: error.message,
    });
  }
};

export const getDrivingSchool = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const drivingSchool = await getDrivingSchoolById(id);

    if (!drivingSchool) {
      return res.status(404).json({ message: "Driving school not found" });
    }

    return res.status(200).json(drivingSchool);
  } catch (error) {
    console.error("GET DRIVING SCHOOL ERROR =>", error);
    return res.status(500).json({
      message: "Error fetching driving school",
      error: error.message,
    });
  }
};

export const updateDrivingSchoolController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const existingDrivingSchool = await getDrivingSchoolById(id);

    if (!existingDrivingSchool) {
      return res.status(404).json({ message: "Driving school not found" });
    }

    const drivingSchool = await updateDrivingSchool(id, req.body);

    return res.status(200).json({
      message: "Driving school updated successfully",
      drivingSchool,
    });
  } catch (error) {
    if (error.message === "NO_DATA_TO_UPDATE") {
      return res.status(400).json({ message: "No data to update" });
    }

    console.error("UPDATE DRIVING SCHOOL ERROR =>", error);
    return res.status(500).json({
      message: "Error updating driving school",
      error: error.message,
    });
  }
};