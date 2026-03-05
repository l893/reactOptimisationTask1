import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthActions, useAuthState } from '../auth';

const navLinkClass = ({ isActive }) =>
  isActive ? 'nav-link nav-link--active' : 'nav-link';

export const Navbar = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAuthState();
  const authActions = useAuthActions();

  const handleLogout = () => {
    authActions.logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <nav className="nav">
        <NavLink to="/" end className={navLinkClass}>
          Home
        </NavLink>
        <NavLink to="/characters" className={navLinkClass}>
          Characters
        </NavLink>
        <NavLink to="/locations" className={navLinkClass}>
          Locations
        </NavLink>
        <NavLink to="/episodes" className={navLinkClass}>
          Episodes
        </NavLink>

        {!isAuthenticated ? (
          <NavLink to="/login" className={navLinkClass}>
            Login
          </NavLink>
        ) : (
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        )}
      </nav>
    </>
  );
};
