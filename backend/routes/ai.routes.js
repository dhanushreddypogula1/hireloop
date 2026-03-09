const express = require('express');
const router = express.Router();
const {
  parseResume, matchJobs, generateCoverLetter, scoreResume, chatbot,
} = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/parse-resume',  protect, parseResume);
router.post('/match-jobs',    protect, matchJobs);
router.post('/cover-letter',  protect, generateCoverLetter);
router.post('/score-resume',  protect, scoreResume);
router.post('/chatbot',       protect, chatbot);

module.exports = router;
