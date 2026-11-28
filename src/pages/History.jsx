import { useLaundry } from "../context/LaundryContext.jsx";
import HistoryCard, {parseTime} from "../components/HistoryCard.jsx";
import { useState } from "react";

function History() {
    const laundry = useLaundry();

    const [machineType, setMachineType] = useState('all')
    const [durationHours, setDurationHours] = useState(0)
    const [durationMinutes, setDurationMinutes] = useState(0)
    const [username, setUsername] = useState('')
    const [date, setDate] = useState('')

    const [page, setPage] = useState(0);

    const applyFilters = (entry) => {
        const machine = laundry.machines.find(machine => machine.id === entry.machineId)
        const time = parseTime(entry)
        const minDurationMinutes = durationHours * 60 + durationMinutes

        if (machineType !== 'all' && machineType !== machine.type) return false
        if (minDurationMinutes > 0 && time.durationMinutes < minDurationMinutes) return false
        if (username !== '' && !laundry.getUserName(entry.userId).toLowerCase().includes(username.toLowerCase())) return false
        if (date !== '' && !entry.dateBegin.startsWith(date)) return false

        return true
    }

    const entries = laundry.history.filter(e => applyFilters(e))

    const pages = []
    for (let i = 0; i < entries.length; i += 8) {
        pages.push(entries.slice(i, i + 8))
    }
    return (
        <>
            <div className='history-layout'>
                <div className="history-container">
                    <div className='history-header'>
                        <h1>Історія використань</h1>
                        {pages.length > 1 && (
                            <div className="paginator">
                                <button className='button switcher round' onClick={() => setPage(page - 1)} disabled={page === 0}>
                                    <i className="bi bi-caret-left-fill"></i>
                                </button>
                                <span>Сторінка {page + 1} з {pages.length}</span>
                                <button className='button switcher round' onClick={() => setPage(page + 1)} disabled={page + 1 === pages.length}>
                                    <i className="bi bi-caret-right-fill"></i>
                                </button>
                            </div>
                        )}
                    </div>
                    {pages[page].map((e, index) => (
                        <HistoryCard key={`${e.userId}-${e.machineId}-${e.dateBegin}-${index}`} entry={e} />
                    ))}
                </div>
                <div className="filters-section">
                    <h1>Фільтри</h1>
                    <div className='filter-element'>
                        <p>Показувати тільки</p>
                        <div className='filter-entries'>
                            <select id='filter-history' onChange={(e) => setMachineType(e.target.value)}>
                                <option value='all'>Всі машини</option>
                                <option value='washer'>Пральні</option>
                                <option value='dryer'>Сушильні</option>
                            </select>
                        </div>
                    </div>
                    <div className='filter-element'>
                        <p>Мін. довжина сесії</p>
                        <div className='filter-entries'>
                            <input type='number' min="0" id='filter-time-hours' onChange={(e) => setDurationHours(parseInt(e.target.value) || 0)}></input>
                            <p>год.</p>
                            <input type='number' min="0" id='filter-time-minutes' onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 0)}></input>
                            <p>хв.</p>
                        </div>
                    </div>
                    <div className='filter-element'>
                        <p>Ім'я користувача</p>
                        <div className='filter-entries'>
                            <input id='filter-name' onChange={(e) => setUsername(e.target.value)}></input>
                        </div>
                    </div>
                    <div className='filter-element'>
                        <p>Дата</p>
                        <div className='filter-entries'>
                            <input type='date' id='filter-date' onChange={(e) => setDate(e.target.value)}></input>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

export default History;