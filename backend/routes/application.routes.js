const express = require('express');
const router = express.Router();
const {
  applyToJob, getMyApplications, getEmployerApplications,
  getApplication, updateStatus, withdrawApplication, addEmployerNote,
} = require('../controllers/application.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/',                  protect, authorize('jobseeker'), applyToJob);
router.get('/my',                 protect, authorize('jobseeker'), getMyApplications);
router.get('/employer',           protect, authorize('employer'),  getEmployerApplications);
router.get('/:id',                protect, getApplication);
router.put('/:id/status',         protect, authorize('employer', 'admin'), updateStatus);
router.put('/:id/withdraw',       protect, authorize('jobseeker'), withdrawApplication);
router.put('/:id/notes',          protect, authorize('employer'), addEmployerNote);

module.exports = router;
