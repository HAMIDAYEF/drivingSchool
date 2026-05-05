// FILE: exam.controller.js
import { ExamService } from '../services/exam.service.js';

const ExamController = {

  // GET /exam
// GET /exam
async list(req, res) {
  try {
    // ON PASSE req.query POUR ACTIVER LE FILTRAGE PAR DATE
    const records = await ExamService.getAll(req.query);
    
    // Note: Pour correspondre à ton frontend Angular qui attend souvent 
    // un tableau direct, vérifie si tu dois renvoyer {records} ou juste records.
    res.json(records); 
  } catch (error) {
    console.error('[ExamController.list]', error);
    res.status(500).json({
      message: error.message || 'Internal server error.',
    });
  }
},
  // GET /exam/:id
  async getById(req, res) {
    try {
      const id = Number(req.params.id);
      if (  !Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid exam ID.' });
      }

      const record = await ExamService.getOne(id);
      res.json(record);
    } catch (error) {
      console.error('[ExamController.getById]', error);
      res.status(404).json({
        message: error.message || 'Exam not found.',
      });
    }
  },

  // POST /exam
  async create(req, res) {
    try {
      const id = await ExamService.create(req.body);
      res.status(201).json({ id });
    } catch (error) {
      console.error('[ExamController.create]', error);
      res.status(400).json({
        message: error.message || 'Failed to create exam.',
      });
    }
  },

  // PUT /exam/:id
  async update(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid exam ID.' });
      }

      const count = await ExamService.update(id, req.body);
      res.json({ updated: count });
    } catch (error) {
      console.error('[ExamController.update]', error);
      res.status(400).json({
        message: error.message || 'Failed to update exam.',
      });
    }
  },

  // DELETE /exam/:id
  async remove(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ message: 'Invalid exam ID.' });
      }

      const count = await ExamService.delete(id);
      res.json({ deleted: count });
    } catch (error) {
      console.error('[ExamController.remove]', error);
      res.status(400).json({
        message: error.message || 'Failed to delete exam.',
      });
    }
  },
};

export default ExamController;