import { useSearchParams } from "react-router-dom";
import { useLaundry } from "../context/LaundryContext.jsx";
import HistoryCard from "../components/HistoryCard.jsx";
import { parseTime } from "../utils/parseTime.js";

const ALLOWED_TYPES = ['all', 'washer', 'dryer']

function History() {
    const laundry = useLaundry();
    const [searchParams, setSearchParams] = useSearchParams()

    const rawType = searchParams.get('type')
    const machineType = ALLOWED_TYPES.includes(rawType) ? rawType : 'all'
    const durationHours = Math.max(0, parseInt(searchParams.get('hours'), 10) || 0)
    const durationMinutes = Math.max(0, parseInt(searchParams.get('mins'), 10) || 0)
    const username = searchParams.get('user') ?? ''
    const date = searchParams.get('date') ?? ''
    const rawPage = Math.max(1, parseInt(searchParams.get('page'), 10) || 1) - 1

    const updateFilter = (key, value, { replace = false } = {}) => {
        const next = new URLSearchParams(searchParams)
        if (!value || value === 'all' || value === '0') {
            next.delete(key)
        } else {
            next.set(key, value)
        }
        next.delete('page')
        setSearchParams(next, { replace })
    };

    const setPage = (nextPageIndex) => {
        const next = new URLSearchParams(searchParams)
        if (nextPageIndex <= 0) {
            next.delete('page')
        } else {
            next.set('page', String(nextPageIndex + 1))
        }
        setSearchParams(next)
    };

    const applyFilters = (entry) => {
        const machine = laundry.machines.find(machine => machine.id === entry.machineId)
        if (!machine) return false

        const time = parseTime(entry)
        const minDurationMinutes = durationHours * 60 + durationMinutes

        if (machineType !== 'all' && machineType !== machine.type) return false
        if (minDurationMinutes > 0 && time.durationMinutes < minDurationMinutes) return false
        if (username.trim() !== '' && !laundry.getUserName(entry.userId).toLowerCase().includes(username.trim().toLowerCase())) return false
        if (date !== '' && !entry.dateBegin.startsWith(date)) return false

        return true
    }

    const entries = laundry.history.filter(applyFilters)

    const pages = []
    for (let i = 0; i < entries.length; i += 8) {
        pages.push(entries.slice(i, i + 8))
    }

    const safePage = pages.length > 0 ? Math.min(rawPage, pages.length - 1) : 0
    const currentEntries = pages[safePage] || []

    return (
        <>
            <div className='history-layout'>
                <div className="history-container">
                    <div className='history-header'>
                        <h1>Історія використань</h1>
                        {pages.length > 1 && (
                            <div className="paginator">
                                <button className='button switcher round'
                                    onClick={() => setPage(safePage - 1)}
                                    disabled={safePage === 0}
                                >
                                    <i className="bi bi-caret-left-fill"></i>
                                </button>
                                <span>Сторінка {safePage + 1} з {pages.length}</span>
                                <button
                                    className='button switcher round'
                                    onClick={() => setPage(safePage + 1)}
                                    disabled={safePage + 1 >= pages.length}
                                >
                                    <i className="bi bi-caret-right-fill"></i>
                                </button>
                            </div>
                        )}
                    </div>

                    {currentEntries.length > 0 ? (
                        currentEntries.map((e, index) => (
                            <HistoryCard key={`${e.userId}-${e.machineId}-${e.dateBegin}-${index}`} entry={e} />
                        ))
                    ) : (
                        <p>За вказаними фільтрами записів в історії не знайдено.</p>
                    )}
                </div>
                <div className="filters-section">
                    <h1>Фільтри</h1>
                    <div className='filter-element'>
                        <p>Показувати тільки</p>
                        <div className='filter-entries'>
                            <select id='filter-history'
                                value={machineType}
                                onChange={(e) => updateFilter('type', e.target.value)}
                            >
                                <option value='all'>Всі машини</option>
                                <option value='washer'>Пральні</option>
                                <option value='dryer'>Сушильні</option>
                            </select>
                        </div>
                    </div>
                    <div className='filter-element'>
                        <p>Мін. довжина сесії</p>
                        <div className='filter-entries'>
                            <input type='number' min="0" id='filter-time-hours'
                                value={durationHours || ''}
                                onChange={(e) => updateFilter('hours', e.target.value, { replace: true })}
                            />
                            <p>год.</p>
                            <input type='number' min="0" id='filter-time-minutes'
                                value={durationMinutes || ''}
                                onChange={(e) => updateFilter('mins', e.target.value, { replace: true })}
                            />
                            <p>хв.</p>
                        </div>
                    </div>
                    <div className='filter-element'>
                        <p>Ім'я користувача</p>
                        <div className='filter-entries'>
                            <input id='filter-name' value={username}
                                onChange={(e) => updateFilter('user', e.target.value, { replace: true })}
                            />
                        </div>
                    </div>
                    <div className='filter-element'>
                        <p>Дата</p>
                        <div className='filter-entries'>
                            <input type='date' id='filter-date'
                                value={date}
                                onChange={(e) => updateFilter('date', e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default History;