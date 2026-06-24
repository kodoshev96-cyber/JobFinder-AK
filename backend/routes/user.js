const express = require('express')

//controller functions
const {
  signupUser,
  loginUser,
  addFavoriteJob,
  removeFavoriteJob,
  deleteUserById,
  addJobCandidature,
  removeJobCandidature,
  getUserProfile,
  updateUserProfile,
  deleteUserProfile,
  getAllUsers,
} = require('../controllers/userController')
const requireAuth = require('../middleware/requireAuth'); // Import your requireAuth middleware

const router = express.Router()

// login route
router.post('/login', loginUser)

// Update favorites
router.post('/signup', signupUser)

// Favorite jobs routes
router.post('/favorites', requireAuth, addFavoriteJob);
router.delete('/favorites/:jobId', requireAuth, removeFavoriteJob);

// Candidature routes
router.post('/candidatures', requireAuth, addJobCandidature);
router.delete('/candidatures/:jobId', requireAuth, removeJobCandidature);

// Profile routes
router.get('/profile', requireAuth, getUserProfile); // To fetch profile
router.put('/profile', requireAuth, updateUserProfile); // To update profile
router.delete('/profile', requireAuth, deleteUserProfile); // To delete profile
// Admin-Only Routes
router.get('/all-users', requireAuth, getAllUsers);
router.delete('/user/:id', requireAuth, deleteUserById);

module.exports = router