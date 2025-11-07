const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const Photo = require('./models/photo');
const User = require('./models/user'); // Import new User model

// --- App Setup ---
const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/photographyStore';
// !! IMPORTANT: Set JWT_SECRET in your environment (e.g., in Render)
const JWT_SECRET = process.env.JWT_SECRET || 'a-very-secret-key-for-development'; 

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serves all our HTML, CSS, and JS

// --- MongoDB Connection ---
mongoose.connect(MONGO_URI)
  .then(() => console.log('Successfully connected to MongoDB'))
  .catch((err) => console.error('Error connecting to MongoDB:', err));

// --- Auth Middleware ---
// This function will be used to protect routes
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token required' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // Add user payload to request
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};


// --- AUTH API ROUTES ---

/**
 * @route   POST /api/users/register
 * @desc    Register a new user
 */
app.post('/api/users/register', async (req, res) => {
  const { fullName, email, username, password } = req.body;

  // Basic validation
  if (!fullName || !email || !username || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    // Check for duplicate user (email or username)
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      return res.status(400).json({ message: 'Username already taken' });
    }

    // Create new user (password will be hashed by the 'pre-save' hook in the model)
    const newUser = new User({
      fullName,
      email,
      username,
      password
    });

    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });

  } catch (err) {
    res.status(500).json({ message: 'Server error during registration', error: err.message });
  }
});

/**
 * @route   POST /api/users/login
 * @desc    Authenticate a user and return a token
 */
app.post('/api/users/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Please provide username and password' });
  }

  try {
    // Find user by username or email
    const user = await User.findOne({ 
      $or: [{ username }, { email: username }] 
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // User is valid, create JWT
    const payload = {
      user: {
        id: user.id,
        username: user.username
      }
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' }); // Token expires in 1 day

    res.json({
      message: 'Login successful',
      token,
      username: user.username
    });

  } catch (err) {
    res.status(500).json({ message: 'Server error during login', error: err.message });
  }
});


// --- PROTECTED PHOTO API ROUTES ---
// We add the 'authMiddleware' to all routes we want to protect.

/**
 * @route   GET /api/photos
 * @desc    Fetch all photos (PROTECTED)
 */
app.get('/api/photos', authMiddleware, async (req, res) => {
  try {
    const photos = await Photo.find();
    res.json(photos);
  } catch (err) {
    res.status(500).json({ message: 'Server error while fetching photos' });
  }
});

/**
 * @route   POST /api/photos
 * @desc    Insert a new photo (PROTECTED)
 */
app.post('/api/photos', authMiddleware, async (req, res) => {
  const { title, description, imageUrl, price } = req.body;

  if (!title || !imageUrl || !price) {
    return res.status(400).json({ message: 'Please provide title, imageUrl, and price' });
  }

  const newPhoto = new Photo({
    title,
    description,
    imageUrl,
    price
  });

  try {
    const savedPhoto = await newPhoto.save();
    res.status(201).json(savedPhoto);
  } catch (err) {
    res.status(500).json({ message: 'Server error while saving photo' });
  }
});

/**
 * @route   DELETE /api/photos/:id
 * @desc    Delete a photo by its ID (PROTECTED)
 */
app.delete('/api/photos/:id', authMiddleware, async (req, res) => {
  try {
    const photo = await Photo.findByIdAndDelete(req.params.id);
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }
    res.json({ message: 'Photo deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error while deleting photo' });
  }
});

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});