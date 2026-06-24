const express = require('express')
const {
  createJob,
  getJobs,
  getSingleJob,
  deleteJob,
  updateJob,
  getAllJobs,
  applyForJob,
  likeJob,
  getJobCandidates,
  getJobLikes,
  addCandidate,
} = require('../controllers/jobController')

// const requireAuth = require('../middleware/requireauth')
const requireAuth = require('../middleware/requireAuth')

// require auth for all jobs routes
const router = express.Router()

router.use(requireAuth)

// get all jobs
router.get('/', getJobs)

router.get('/all', getAllJobs)

// get a single job 
router.get('/:id', getSingleJob)

// post a new job
router.post('/', createJob)

// delete a new job
router.delete('/:id', deleteJob)

// update a new job
router.patch('/:id', updateJob)

// Apply for a job
router.post('/:id/apply', applyForJob);

// Like a job
router.post('/:id/like', likeJob);

// Get all candidates for a job
router.get('/:id/candidates', getJobCandidates);

// Get all users who liked a job
router.get('/:id/likes', getJobLikes);

// In your jobRoutes.js

// Optional admin-only helper (adds a candidate by userId)
router.post('/:id/candidate', addCandidate);

module.exports = router