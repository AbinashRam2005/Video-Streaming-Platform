import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import VideoCard from '../components/VideoCard';
import Sidebar from '../components/Sidebar';

export default function Home() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [searchParams] = useSearchParams();

  useEffect(() => {
    fetchVideos();
  }, [category, searchParams]);

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const search = searchParams.get('search') || '';
      const params = {};
      if (search) params.search = search;
      if (category !== 'All') params.category = category;

      const { data } = await api.get('/videos', { params });
      setVideos(data.videos);
    } catch (err) {
      console.error('Failed to fetch videos:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar selectedCategory={category} onCategoryChange={setCategory} />
      <div className="flex-grow-1" style={{ marginLeft: 200, padding: '20px' }}>
        <h5 className="mb-3">
          {searchParams.get('search')
            ? `Results for "${searchParams.get('search')}"`
            : category === 'All'
            ? 'Recommended'
            : category}
        </h5>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-camera-video-off" style={{ fontSize: 48 }}></i>
            <p className="mt-3">No videos found</p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-3">
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
