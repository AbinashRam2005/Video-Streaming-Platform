import { useRef, useEffect } from 'react';
import { BASE_URL } from '../utils/api';

export default function VideoPlayer({ videoId }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [videoId]);

  return (
    <div className="ratio ratio-16x9 bg-black rounded overflow-hidden">
      <video
        ref={videoRef}
        controls
        autoPlay
        className="w-100"
        style={{ backgroundColor: '#000' }}
      >
        <source
          src={`${BASE_URL}/api/videos/stream/${videoId}`}
          type="video/mp4"
        />
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
