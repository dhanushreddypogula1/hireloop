const express = require('express');
const router = express.Router();
const {
  updateProfile, updateEducation, updateExperience,
  uploadResume, uploadAvatar, getUserProfile,
} = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');
const { uploadResume: resumeUpload, uploadPhoto } = require('../config/cloudinary');

router.get('/:id',                   getUserProfile);
router.put('/profile',               protect, updateProfile);
router.put('/education',             protect, updateEducation);
router.put('/experience',            protect, updateExperience);
router.post('/resume',               protect, resumeUpload.single('resume'), uploadResume);
router.post('/avatar',               protect, uploadPhoto.single('avatar'),  uploadAvatar);

module.exports = router;
