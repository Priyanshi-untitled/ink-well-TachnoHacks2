import { validationResult } from 'express-validator';
import Post from '../models/Post.js';

export const getPosts = async (req, res) => {
  const { page = 1, limit = 9, tag, search, author } = req.query;
  const filter = { published: true };

  if (tag) filter.tags = tag;
  if (author) filter.author = author;
  if (search) filter.$text = { $search: search };

  const total = await Post.countDocuments(filter);
  const posts = await Post.find(filter)
    .populate('author', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ posts, total, pages: Math.ceil(total / limit), currentPage: Number(page) });
};

export const getPost = async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug }).populate('author', 'name email bio');
  if (!post) return res.status(404).json({ message: 'Post not found' });
  res.json({ post });
};

export const createPost = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });

  const { title, excerpt, content, coverImage, tags } = req.body;
  const post = await Post.create({
    title, excerpt, content, coverImage,
    tags: tags?.map((t) => t.trim().toLowerCase()) || [],
    author: req.user._id,
  });

  await post.populate('author', 'name email');
  res.status(201).json({ post });
};

export const updatePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (post.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to edit this post' });
  }

  const { title, excerpt, content, coverImage, tags, published } = req.body;
  Object.assign(post, { title, excerpt, content, coverImage, published,
    tags: tags?.map((t) => t.trim().toLowerCase()) || post.tags });

  await post.save();
  await post.populate('author', 'name email');
  res.json({ post });
};

export const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Post not found' });
  if (post.author.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to delete this post' });
  }
  await post.deleteOne();
  res.json({ message: 'Post deleted' });
};

export const getMyPosts = async (req, res) => {
  const posts = await Post.find({ author: req.user._id }).sort({ createdAt: -1 });
  res.json({ posts });
};
