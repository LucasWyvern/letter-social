import { NavLink } from 'react-router-dom';
import './Navigation.css';

const NAV_ITEMS = [
  ['/', 'Trang chủ'],
  ['/create', 'Đăng bài'],
  ['/map', 'Bản đồ'],
  ['/profile', 'Hồ sơ'],
  ['/about', 'Giới thiệu'],
];

export default function Navigation() {
  return (
    <nav className="nav" aria-label="Điều hướng chính">
      {NAV_ITEMS.map(([to, label]) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
