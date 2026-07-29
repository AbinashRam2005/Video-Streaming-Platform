import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Navbar({ user, setUser }) {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/?search=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark fixed-top">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" to="/">
          <i className="bi bi-play-btn-fill me-2 text-danger"></i>
          Video Streaming Platform
        </Link>

        <form className="d-flex mx-auto" style={{ maxWidth: 500, flex: 1 }} onSubmit={handleSearch}>
          <input
            className="form-control me-2"
            type="search"
            placeholder="Search videos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-outline-light" type="submit">
            <i className="bi bi-search"></i>
          </button>
        </form>

        <div className="d-flex align-items-center gap-2">
          {user ? (
            <>
              <Link to="/upload" className="btn btn-danger btn-sm">
                <i className="bi bi-upload me-1"></i> Upload
              </Link>
              <Link to="/dashboard" className="btn btn-outline-light btn-sm">
                <i className="bi bi-grid me-1"></i> Dashboard
              </Link>
              <span className="text-light small">{user.username}</span>
              <button className="btn btn-outline-secondary btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline-light btn-sm">Login</Link>
              <Link to="/register" className="btn btn-danger btn-sm">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
