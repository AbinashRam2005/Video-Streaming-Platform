import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { BASE_URL } from '../utils/api';

export default function Dashboard({ user }) {
  const [data, setData] = useState({ videos: [], stats: {} });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchDashboard();
  }, [user]);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/users/dashboard');
      setData(data);
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (videoId) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    try {
      await api.delete(`/videos/${videoId}`);
      setData((prev) => ({
        ...prev,
        videos: prev.videos.filter((v) => v._id !== videoId),
      }));
    } catch (err) {
      console.error('Failed to delete video:', err);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-danger" role="status" />
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: 20 }}>
      <h3 className="mb-4">
        <i className="bi bi-speedometer2 me-2"></i>Dashboard
      </h3>

      {/* Stats */}
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card bg-dark text-light border-secondary text-center p-3">
            <h2 className="text-danger">{data.stats.totalVideos || 0}</h2>
            <small className="text-muted">Total Videos</small>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-dark text-light border-secondary text-center p-3">
            <h2 className="text-danger">{data.stats.totalViews || 0}</h2>
            <small className="text-muted">Total Views</small>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card bg-dark text-light border-secondary text-center p-3">
            <h2 className="text-danger">{data.stats.totalLikes || 0}</h2>
            <small className="text-muted">Total Likes</small>
          </div>
        </div>
      </div>

      {/* Videos list */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5>Your Videos</h5>
        <Link to="/upload" className="btn btn-danger btn-sm">
          <i className="bi bi-plus-lg me-1"></i> Upload New
        </Link>
      </div>

      {data.videos.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-camera-video" style={{ fontSize: 48 }}></i>
          <p className="mt-2">You haven't uploaded any videos yet</p>
          <Link to="/upload" className="btn btn-danger">Upload your first video</Link>
        </div>
      ) : (
        <div className="list-group">
          {data.videos.map((video) => (
            <div key={video._id} className="list-group-item bg-dark text-light border-secondary d-flex align-items-center gap-3">
              <img
                src={
                  video.thumbnailUrl
                    ? `${BASE_URL}${video.thumbnailUrl}`
                    : 'https://via.placeholder.com/120x68?text=No+Thumb'
                }
                alt={video.title}
                style={{ width: 120, height: 68, objectFit: 'cover', borderRadius: 4 }}
              />
              <div className="flex-grow-1">
                <Link to={`/watch/${video._id}`} className="text-light text-decoration-none">
                  <strong>{video.title}</strong>
                </Link>
                <div className="small text-muted">
                  {video.views} views · {video.likes?.length || 0} likes ·{' '}
                  {new Date(video.createdAt).toLocaleDateString()}
                </div>
              </div>
              <button
                className="btn btn-outline-danger btn-sm"
                onClick={() => handleDelete(video._id)}
              >
                <i className="bi bi-trash"></i>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
