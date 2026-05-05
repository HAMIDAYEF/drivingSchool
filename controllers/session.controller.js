import {
  getAllSessions,
  getSessionById,
  getSessionsByInstructor,
  getSessionsByCandidate,
  getTodaySessions,
  createSession,
  updateSession,
  deleteSession,
} from "../services/session.service.js";

// GET /api/session  →  Tous les sessions (avec candidate + instructor)
// GET /api/session  →  Accepte maintenant ?startDate=...&endDate=...
export const getAllSessionsController = async (req, res) => {
  try {
    let sessions;

    // Si l'URL contient ?today=true, on utilise votre fonction spécifique
    if (req.query.today === 'true') {
      sessions = await getTodaySessions(); 
    } else {
      // Sinon, on utilise la recherche globale avec les filtres classiques
      sessions = await getAllSessions(req.query); 
    }

    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};




// GET /api/session/:id
export const getSessionByIdController = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!id) {
      return res.status(400).json({ message: "Missing session id" });
    }

    const session = await getSessionById(id);

    if (!session) {
      return res.status(404).json({ message: "Séance non trouvée" });
    }

    return res.status(200).json(session);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// GET /api/session/instructor/:instructorId
export const getSessionsByInstructorController = async (req, res) => {
  try {
    const sessions = await getSessionsByInstructor(req.params.instructorId);
    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};

// GET /api/session/candidate/:candidateId   (optionnel, pour le candidat)
export const getSessionsByCandidateController = async (req, res) => {
  try {
    const sessions = await getSessionsByCandidate(req.params.candidateId);
    return res.status(200).json(sessions);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
export const createSessionController = async (req, res) => {
  try {
    const { startTime, endTime, candidateId, instructorId, typeSession, status } = req.body;

    if (!startTime || !endTime || !candidateId || !instructorId) {
      return res.status(400).json({ message: "Champs manquants" });
    }

    const session = await createSession({
      startTime,
      endTime,
      candidateId,
      instructorId,
      typeSession,
      status
    });

    return res.status(201).json({
      message: "Session créée avec succès",
      session,
    });

  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
};
// PUT /api/session/:id
export const updateSessionController = async (req, res) => {
  try {
    const session = await updateSession(req.params.id, req.body);
    return res.status(200).json({
      message: "Séance mise à jour avec succès",
      session
    });
  } catch (error) {
    console.error(error);
    const status = error.message.includes("INVALID") ? 400 : 500;
    return res.status(status).json({
      message: error.message || "Erreur lors de la mise à jour",
      error: error.message
    });
  }
};

// DELETE /api/session/:id
export const deleteSessionController = async (req, res) => {
  try {
    await deleteSession(req.params.id);
    return res.status(200).json({ 
      message: "Séance supprimée avec succès" 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ 
      message: "Erreur lors de la suppression de la séance",
      error: error.message 
    });
  }

};
// get Today Sessions

