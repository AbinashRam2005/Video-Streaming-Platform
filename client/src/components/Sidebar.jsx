import { Link } from 'react-router-dom';

const categories = [
  { name: 'All', icon: 'bi-house' },
  { name: 'Music', icon: 'bi-music-note-beamed' },
  { name: 'Gaming', icon: 'bi-controller' },
  { name: 'Education', icon: 'bi-book' },
  { name: 'Sports', icon: 'bi-trophy' },
  { name: 'News', icon: 'bi-newspaper' },
  { name: 'Entertainment', icon: 'bi-film' },
  { name: 'Technology', icon: 'bi-cpu' },
];

export default function Sidebar({ selectedCategory, onCategoryChange }) {
  return (
    <div className="sidebar bg-dark text-light p-3" style={{
      width: 200,
      minHeight: 'calc(100vh - 56px)',
      position: 'fixed',
      top: 56,
      left: 0,
      overflowY: 'auto',
    }}>
      <h6 className="text-muted mb-3">Categories</h6>
      <ul className="nav flex-column">
        {categories.map((cat) => (
          <li className="nav-item" key={cat.name}>
            <button
              className={`nav-link text-light d-flex align-items-center gap-2 btn btn-link ${
                selectedCategory === cat.name ? 'fw-bold text-danger' : ''
              }`}
              onClick={() => onCategoryChange(cat.name)}
              style={{ textDecoration: 'none' }}
            >
              <i className={`bi ${cat.icon}`}></i>
              {cat.name}
            </button>
          </li>
        ))}
      </ul>
      <hr className="border-secondary" />
      <ul className="nav flex-column">
        <li className="nav-item">
          <Link to="/" className="nav-link text-light">
            <i className="bi bi-house me-2"></i> Home
          </Link>
        </li>
        <li className="nav-item">
          <Link to="/dashboard" className="nav-link text-light">
            <i className="bi bi-grid me-2"></i> Dashboard
          </Link>
        </li>
      </ul>
    </div>
  );
}
