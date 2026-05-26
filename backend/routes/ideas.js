const express = require('express');
const router = express.Router();
const ideaController = require('../controllers/ideaController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', ideaController.getAllIdeas);
router.get('/overview', ideaController.getOverview);
router.get('/:id', ideaController.getIdeaById);
router.post('/', ideaController.createIdea);
router.put('/:id', ideaController.updateIdea);
router.delete('/:id', ideaController.deleteIdea);
router.post('/similar', ideaController.findSimilarIdeas);

module.exports = router;
