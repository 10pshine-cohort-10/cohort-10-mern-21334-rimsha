const { Router } = require('express');
const noteController = require('../controllers/noteController');
const requireAuth = require('../middleware/auth');

const router = Router();

router.use(requireAuth);
router.route('/').get(noteController.list).post(noteController.create);
router.post('/import', noteController.importNotes);
router.route('/:id').get(noteController.get).put(noteController.update).delete(noteController.remove);

module.exports = router;
