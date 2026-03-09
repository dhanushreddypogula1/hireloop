const express = require('express');
const router = express.Router();
const {
  getJobs, getJob, createJob, updateJob, deleteJob, getMyJobs, getFeaturedJobs,
} = require('../controllers/job.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.get('/',                getFeaturedJobs); // featured on homepage — NOTE: order matters
router.get('/search',          getJobs);
router.get('/employer/my-jobs',protect, authorize('employer', 'admin'), getMyJobs);
router.get('/:id',             getJob);
router.post('/',               protect, authorize('employer', 'admin'), createJob);
router.put('/:id',             protect, authorize('employer', 'admin'), updateJob);
router.delete('/:id',          protect, authorize('employer', 'admin'), deleteJob);

module.exports = router;
