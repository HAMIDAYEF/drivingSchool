// FILE: iplanning.controller.js
import {
  getAllSchedules,
  getSchedulesByInstructor,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  updateAllInstructorSchedules
} from "../services/instructorplanning.service.js";

const IPlanningController = {

  // GET /api/planning  → All schedules
  async getAll(req, res) {
    try {
      const schedules = await getAllSchedules();
      return res.status(200).json({ records: schedules });
    } catch (error) {
      console.error("[IPlanningController.getAll]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // GET /api/planning/:instructorId  → Schedules of one instructor
  // GET /api/planning/:instructorId
async getByInstructor(req, res) {
  try {
    const instructorId = Number(req.params.instructorId);
    const { startOfWeek } = req.query; // Récupère ?startOfWeek=2026-04-27
    
    if (isNaN(instructorId) || instructorId <= 0) {
      return res.status(400).json({ message: "ID instructeur invalide" });
    }

    if (!startOfWeek) {
      return res.status(400).json({ message: "Date de début de semaine manquante" });
    }

    // On passe l'ID et la date au service[cite: 5, 6]
    const schedules = await getSchedulesByInstructor(instructorId, startOfWeek);
    
    return res.status(200).json(schedules || []);
  } catch (error) {
    console.error("[IPlanningController.getByInstructor] Error:", error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
},
  // POST /api/planning
async create(req, res) {
  try {
    const data = req.body;

    // SI LE PAYLOAD CONTIENT UN TABLEAU 'schedules'
    if (data.schedules && Array.isArray(data.schedules)) {
      // On récupère l'ID du moniteur depuis le premier élément du tableau
      const instructorId = data.schedules[0]?.instructorId;
      
      if (!instructorId) {
        return res.status(400).json({ message: "instructorId manquant dans les données" });
      }

      // On appelle le service Bulk qui va créer une ligne par créneau
      const result = await updateAllInstructorSchedules(instructorId, data.schedules);
      
      return res.status(201).json({ 
        message: "Planning créé avec succès (chaque créneau est une ligne)", 
        data: result 
      });
    }

    // CAS CLASSIQUE : Création d'un seul créneau
    const schedule = await createSchedule(data);
    return res.status(201).json({ 
      message: "Créneau créé avec succès", 
      data: schedule 
    });

  } catch (error) {
    console.error("[IPlanningController.create]", error);
    
    if (error.message === "TIME_SLOT_CONFLICT") {
      return res.status(409).json({ message: "Conflit de créneau" });
    }
    return res.status(500).json({ message: "Erreur serveur" });
  }
},

// PUT /api/planning/:id  <-- Ici :id sera 17



    // Cas par défaut (si on n'envoie pas de tableau)
  
// PUT /api/planning/:id

// PUT /api/planning/:id
async update(req, res) {
  try {
    // 1. Récupération et validation de l'ID depuis l'URL
    const instructorId = Number(req.params.id); 

    if (isNaN(instructorId) || instructorId <= 0) {
      return res.status(400).json({ message: "ID instructeur invalide" });
    }

    // 2. Extraction flexible des données
    // Si req.body est un tableau, on le prend directement. 
    // Sinon, on cherche la clé 'schedules'.
    const schedules = Array.isArray(req.body) ? req.body : req.body.schedules; 

    // 3. Vérification de la présence des données
    if (!schedules) {
      return res.status(400).json({ 
        message: "Données de planning manquantes. Envoyez un tableau ou un objet { schedules: [] }" 
      });
    }

    // 4. Appel au service Bulk[cite: 5]
    // Note : On ne passe plus startOfWeek car le service utilise maintenant 
    // les scheduleDate individuelles présentes dans chaque slot.
    const result = await updateAllInstructorSchedules(instructorId, schedules);
    
    return res.status(200).json({ 
      message: "Planning mis à jour avec succès", 
      count: result.count // Retourne le nombre de créneaux créés
    });

  } catch (error) {
    // Log précis pour le débogage dans ton terminal Node[cite: 5]
    console.error("[IPlanningController.update] Error detail:", error);
    return res.status(500).json({ message: "Erreur serveur lors de la mise à jour" });
  }
},

  // DELETE /api/planning/:id
  async remove(req, res) {
    try {
      const id = Number(req.params.id);
      if (isNaN(id) || id <= 0) {
        return res.status(400).json({ message: "ID invalide" });
      }

      await deleteSchedule(id);
      return res.status(200).json({ message: "Créneau supprimé avec succès" });
    } catch (error) {
      console.error("[IPlanningController.remove]", error);
      return res.status(500).json({ message: "Erreur serveur" });
    }
  },
};

export default IPlanningController;