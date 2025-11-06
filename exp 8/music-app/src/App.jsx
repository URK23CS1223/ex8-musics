// src/App.jsx
import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api/songs';

function App() {
  const [songs, setSongs] = useState([]);
  const [newSong, setNewSong] = useState({ title: '', artist: '', duration: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSongs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setSongs(data);
    } catch (err) {
      setError('Failed to fetch songs. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSongs();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewSong(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!newSong.title || !newSong.artist) {
      setError('Title and Artist must be filled out.');
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newSong,
          duration: parseInt(newSong.duration) || undefined
        }),
      });
      if (!response.ok) throw new Error(`Failed to add song. Status: ${response.status}`);

      const addedSong = await response.json();
      setSongs(prev => [...prev, addedSong]);
      setNewSong({ title: '', artist: '', duration: '' });
    } catch (err) {
      setError('Could not submit data to the server.');
    }
  };

  // --- DELETE Operation ---
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete song.');
      setSongs(prev => prev.filter(song => song._id !== id));
    } catch (err) {
      setError('Error deleting song.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black text-white flex flex-col items-center py-10 px-4">
      <div className="max-w-2xl w-full bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/20">
        <h1 className="text-4xl font-bold text-center mb-8 text-pink-400 drop-shadow-lg">
          🎵 Music Playlist Manager
        </h1>

        {error && (
          <div className="bg-red-500/20 border border-red-400 text-red-300 rounded-lg px-4 py-2 mb-4 text-center">
            {error}
          </div>
        )}

        {/* Insert Section */}
        <h2 className="text-2xl font-semibold mb-4 text-pink-300">➕ Add New Song</h2>
        <form onSubmit={handleSubmit} className="space-y-4 mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              name="title"
              placeholder="Title"
              value={newSong.title}
              onChange={handleInputChange}
              required
              className="p-3 rounded-lg bg-white/20 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
            <input
              name="artist"
              placeholder="Artist"
              value={newSong.artist}
              onChange={handleInputChange}
              required
              className="p-3 rounded-lg bg-white/20 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
            <input
              name="duration"
              type="number"
              placeholder="Duration (seconds)"
              value={newSong.duration}
              onChange={handleInputChange}
              className="p-3 rounded-lg bg-white/20 placeholder-gray-300 text-white focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-pink-500 hover:bg-pink-600 rounded-lg text-white font-semibold transition duration-300"
          >
            Insert Song
          </button>
        </form>

        <hr className="border-gray-700 mb-6" />

        {/* Fetch + Delete Section */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-pink-300">🎧 Available Songs</h2>
          <button
            onClick={fetchSongs}
            className="text-sm px-3 py-1 bg-indigo-500 hover:bg-indigo-600 rounded-md transition"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-center text-gray-400">Loading songs...</p>
        ) : (
          <ul className="space-y-3">
            {songs.length > 0 ? (
              songs.map(song => (
                <li
                  key={song._id}
                  className="flex justify-between items-center bg-white/10 hover:bg-white/20 transition p-4 rounded-xl shadow-md"
                >
                  <div>
                    <p className="text-lg font-medium">{song.title}</p>
                    <p className="text-sm text-gray-300">
                      by {song.artist} {song.duration ? `(${song.duration}s)` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(song._id)}
                    className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm transition"
                  >
                    Delete
                  </button>
                </li>
              ))
            ) : (
              <p className="text-center text-gray-400">No songs found. Add one!</p>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
