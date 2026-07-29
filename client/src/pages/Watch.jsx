import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import VideoPlayer from '../components/VideoPlayer';

export default function Watch({ user }) {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);

  useEffect(() => {
    fetchVideo();
    fetchComments();
  }, [id]);

  const fetchVideo = async () => {
    try {
      const { data } = await api.get(`/videos/${id}`);
      setVideo(data);
      setLikes(data.likes?.length || 0);
      setDislikes(data.dislikes?.length || 0);
    } catch (err) {
      console.error('Failed to fetch video:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const { data } = await api.get(`/videos/comments/${id}`);
      setComments(data);
    } catch (err) {
      console.error('Failed to fetch comments:', err);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !user) return;
    try {
      const { data } = await api.post('/videos/comments', {
        text: commentText,
        videoId: id,
      });
      setComments([data, ...comments]);
      setCommentText('');
    } catch (err) {
      console.error('Failed to post comment:', err);
    }
  };

  const handleLike = async () => {
    if (!user) return;
    try {
      const { data } = await api.post(`/videos/${id}/like`);
      setLikes(data.likes);
      setDislikes(data.dislikes);
    } catch (err) {
      console.error('Failed to like video:', err);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-danger" role="status" />
      </div>
    );
  }

  if (!video) {
    return <div className="text-center py-5 text-muted">Video not found</div>;
  }

  return (
    <div className="container-fluid" style={{ marginLeft: 0, padding: '20px 40px' }}>
      <div className="row">
        {/* Main video section */}
        <div className="col-lg-8">
          <VideoPlayer videoId={id} />

          <div className="mt-3">
            <h4>{video.title}</h4>
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-3">
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle bg-secondary d-flex align-items-center justify-content-center"
                    style={{ width: 40, height: 40 }}
                  >
                    {video.uploader?.username?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <strong>{video.uploader?.username}</strong>
                    <small className="d-block text-muted">
                      {video.uploader?.subscribers || 0} subscribers
                    </small>
                  </div>
                </div>
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-outline-light btn-sm" onClick={handleLike}>
                  <i className="bi bi-hand-thumbs-up me-1"></i> {likes}
                </button>
                <span className="text-muted align-self-center">
                  {video.views} views
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="bg-dark rounded p-3 mt-3">
              <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                {video.description || 'No description'}
              </p>
              {video.tags?.length > 0 && (
                <div className="mt-2">
                  {video.tags.map((tag) => (
                    <span key={tag} className="badge bg-secondary me-1">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Comments */}
          <div className="mt-4">
            <h6>{comments.length} Comments</h6>

            {user && (
              <form onSubmit={handleComment} className="d-flex gap-2 mb-3">
                <input
                  type="text"
                  className="form-control bg-dark text-light border-secondary"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button type="submit" className="btn btn-danger" disabled={!commentText.trim()}>
                  Post
                </button>
              </form>
            )}

            {comments.map((comment) => (
              <div key={comment._id} className="d-flex gap-2 mb-3">
                <div
                  className="rounded-circle bg-secondary d-flex align-items-center justify-content-center"
                  style={{ width: 32, height: 32, minWidth: 32, fontSize: 12 }}
                >
                  {comment.user?.username?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <strong className="small">{comment.user?.username}</strong>
                  <small className="text-muted ms-2">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </small>
                  <p className="mb-0 small">{comment.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar placeholder for recommended */}
        <div className="col-lg-4">
          <h6 className="text-muted">Up Next</h6>
          <p className="text-muted small">Recommended videos will appear here</p>
        </div>
      </div>
    </div>
  );
}
