import { Link } from 'react-router-dom';
import { BASE_URL } from '../utils/api';

function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    { label: 'year', seconds: 31536000 },
    { label: 'month', seconds: 2592000 },
    { label: 'week', seconds: 604800 },
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ];
  for (const interval of intervals) {
    const count = Math.floor(seconds / interval.seconds);
    if (count >= 1) return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
  }
  return 'Just now';
}

export default function VideoCard({ video }) {
  const thumbnail = video.thumbnailUrl
    ? `${BASE_URL}${video.thumbnailUrl}`
    : 'https://via.placeholder.com/320x180?text=No+Thumbnail';

  return (
    <div className="col">
      <Link to={`/watch/${video._id}`} className="text-decoration-none">
        <div className="card bg-dark text-light border-0 h-100 video-card">
          <img
            src={thumbnail}
            className="card-img-top"
            alt={video.title}
            style={{ height: 180, objectFit: 'cover', borderRadius: '8px' }}
          />
          <div className="card-body px-1 py-2">
            <div className="d-flex gap-2">
              <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center"
                style={{ width: 36, height: 36, minWidth: 36, fontSize: 14 }}>
                {video.uploader?.username?.charAt(0).toUpperCase() || '?'}
              </div>
              <div>
                <h6 className="card-title mb-1" style={{ fontSize: 14, lineHeight: 1.3 }}>
                  {video.title}
                </h6>
                <small className="text-muted d-block">{video.uploader?.username || 'Unknown'}</small>
                <small className="text-muted">
                  {video.views} views · {timeAgo(video.createdAt)}
                </small>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
