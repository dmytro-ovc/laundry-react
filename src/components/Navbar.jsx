import 'bootstrap-icons/font/bootstrap-icons.css';

function Navbar({ isAdmin }) {
    return (
        <>
        <div className='navbar'>
            <button>
                <i className="bi bi-house-door-fill"></i>
                Головна
            </button>
            <button>
                <i className="bi bi-list"></i>
                Всі машини
            </button>
            <button>
                <i className="bi bi-clock-fill"></i>
                Історія
            </button>
            <button>
                <i className="bi bi-bar-chart-line-fill"></i>
                Статистика
            </button>
            <div className='right'>
                {isAdmin ? (<button>
                    <i className="bi bi-key-fill"></i>
                    Адмін-панель
                </button>) : null}
                <button className='exit'>
                    <i className="bi bi-door-open-fill"></i>
                    Вихід
                </button>
            </div>
        </div>
        </>
    )
}

export default Navbar;