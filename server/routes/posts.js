import { Router } from 'express';
import { body } from 'express-validator';
import { getPosts, getPost, createPost, updatePost, deletePost, getMyPosts } from '../controllers/posts.js';
import { protect } from '../middleware/auth.js';

const router = Router();

const postValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 120 }).withMessage('Title too long'),
  body('excerpt').trim().notEmpty().withMessage('Excerpt is required').isLength({ max: 300 }).withMessage('Excerpt too long'),
  body('content').trim().notEmpty().withMessage('Content is required'),
];

router.get('/', getPosts);
router.get('/mine', protect, getMyPosts);
router.get('/:slug', getPost);
router.post('/', protect, postValidation, createPost);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);

export default router;
