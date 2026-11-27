import { NavLink } from 'react-router-dom';
import 'bootstrap-icons/font/bootstrap-icons.css';

function Navbar({ isAdmin }) {
    const getLinkClass = ({ isActive }) => isActive ? 'nav-btn active' : 'nav-btn';

    return (
        <div className='navbar'>
            <NavLink to="/" className={getLinkClass}>
                <i className="bi bi-house-door-fill"></i><p>Головна</p>
            </NavLink>
            <NavLink to="/machines" className={getLinkClass}>
                <i className="bi bi-list"></i><p>Машини</p>
            </NavLink>
            <NavLink to="/history" className={getLinkClass}>
                <i className="bi bi-clock-fill"></i><p>Історія</p>
            </NavLink>
            <NavLink to="/statistics" className={getLinkClass}>
                <i className="bi bi-bar-chart-line-fill"></i><p>Інфо</p>
            </NavLink>

            <div className='right'>
                {isAdmin && (
                    <NavLink to="/admin" className={getLinkClass}>
                        <i className="bi bi-key-fill"></i><p>Адмін</p>
                    </NavLink>
                )}
                <button className='nav-btn exit'>
                    <i className="bi bi-door-open-fill"></i><p>Вихід</p>
                </button>
            </div>
        </div>
    );
}

export default Navbar;