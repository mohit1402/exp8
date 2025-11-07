const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Photo = require('./models/photo'); // Import the model

// --- App Setup ---
const app = express();
const PORT = process.env.PORT || 3000;
// NEW
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/photographyStore';

// --- Middleware ---
app.use(cors()); // Allows cross-origin requests
app.use(express.json()); // Parses incoming JSON bodies
app.use(express.static('public')); // Serves static files from the 'public' directory

// --- MongoDB Connection ---
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB');
  })
  .catch((err) => {
    console.error('Error connecting to MongoDB:', err);
  });

// --- API Routes ---

/**
 * @route   GET /api/photos
 * @desc    Fetch all photos from the database
 */
app.get('/api/photos', async (req, res) => {
  try {
    const photos = await Photo.find();
    res.json(photos);
  } catch (err) {
    res.status(500).json({ message: 'Server error while fetching photos' });
  }
});

/**
 * @route   POST /api/photos
 * @desc    Insert a new photo into the database
 */
app.post('/api/photos', async (req, res) => {
  const { title, description, imageUrl, price } = req.body;

  // Basic validation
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
    res.status(201).json(savedPhoto); // 201 Created
  } catch (err) {
    res.status(500).json({ message: 'Server error while saving photo' });
  }
});

/**
 * @route   DELETE /api/photos/:id
 * @desc    Delete a photo by its ID
 */
app.delete('/api/photos/:id', async (req, res) => {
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