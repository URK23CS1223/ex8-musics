// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = 5000;
const MONGO_URI = "mongodb://127.0.0.1:27017/musicDB";

// Middleware
app.use(cors());
app.use(express.json()); // Allows parsing of JSON request bodies

// --- Database Connection ---
mongoose.connect(MONGO_URI)
  .then(() => console.log('🟢 MongoDB connected successfully'))
  .catch(err => console.error('🔴 MongoDB connection error:', err));

// --- Mongoose Schema and Model ---
const songSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artist: { type: String, required: true },
  duration: { type: Number } // Duration in seconds
});

const Song = mongoose.model('Song', songSchema);

// --- API Routes (Endpoints) ---

// 1. FETCH all songs (READ operation)
app.get('/api/songs', async (req, res) => {
  try {
    const songs = await Song.find({});
    res.status(200).json(songs);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching songs', error });
  }
});

// 2. INSERT a new song (CREATE operation)
app.post('/api/songs', async (req, res) => {
  try {
    const { title, artist, duration } = req.body;
    if (!title || !artist) {
      return res.status(400).json({ message: 'Title and artist are required.' });
    }

    const newSong = new Song({ title, artist, duration });
    const savedSong = await newSong.save();
    res.status(201).json(savedSong);
  } catch (error) {
    res.status(500).json({ message: 'Error inserting song', error });
  }
});

app.delete('/api/songs/:id', async (req, res) => {
  try {
    console.log("🗑️ Received delete for:", req.params.id); // <--- Add this
    const { id } = req.params;
    const deletedSong = await Song.findByIdAndDelete(id);
    if (!deletedSong) {
      console.log("⚠️ Song not found for ID:", id);
      return res.status(404).json({ message: 'Song not found' });
    }
    console.log("✅ Song deleted successfully:", deletedSong.title);
    res.json({ message: 'Song deleted successfully' });
  } catch (error) {
    console.error("❌ Error deleting:", error);
    res.status(500).json({ message: 'Error deleting song', error });
  }
});


// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
