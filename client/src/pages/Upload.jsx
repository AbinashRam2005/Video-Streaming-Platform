import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const categories = ['General', 'Music', 'Gaming', 'Education', 'Sports', 'News', 'Entertainment', 'Technology'];

export default function Upload({ user }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="text-center py-5">
        <h5>Please login to upload videos</h5>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a video file');
      return;
    }

    setError('');
    setUploading(true);

    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', title);
    formData.append('description', description);
    formData.append('category', category);
    formData.append('tags', tags);

    try {
      const { data } = await api.post('/videos/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          setProgress(Math.round((e.loaded * 100) / e.total));
        },
      });
      navigate(`/watch/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 600, marginTop: 30 }}>
      <h3 className="mb-4">
        <i className="bi bi-cloud-upload me-2"></i>Upload Video
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Video File</label>
          <input
            type="file"
            className="form-control bg-dark text-light border-secondary"
            accept="video/*"
            onChange={(e) => setFile(e.target.files[0])}
            required
          />
          {file && <small className="text-muted">{file.name} ({(file.size / 1048576).toFixed(1)} MB)</small>}
        </div>

        <div className="mb-3">
          <label className="form-label">Title</label>
          <input
            type="text"
            className="form-control bg-dark text-light border-secondary"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={100}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className="form-control bg-dark text-light border-secondary"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={5000}
          />
        </div>

        <div className="row mb-3">
          <div className="col">
            <label className="form-label">Category</label>
            <select
              className="form-select bg-dark text-light border-secondary"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="col">
            <label className="form-label">Tags (comma separated)</label>
            <input
              type="text"
              className="form-control bg-dark text-light border-secondary"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="react, tutorial, web"
            />
          </div>
        </div>

        {uploading && (
          <div className="mb-3">
            <div className="progress">
              <div
                className="progress-bar bg-danger"
                role="progressbar"
                style={{ width: `${progress}%` }}
              >
                {progress}%
              </div>
            </div>
          </div>
        )}

        <button type="submit" className="btn btn-danger w-100" disabled={uploading}>
          {uploading ? `Uploading... ${progress}%` : 'Upload Video'}
        </button>
      </form>
    </div>
  );
}
