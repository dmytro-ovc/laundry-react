import { useSearchParams } from "react-router-dom";
import {useLaundry} from "../context/LaundryContext.jsx";
import MachineCard from "../components/MachineCard.jsx";
import EditMachineForm from "../components/EditMachineForm.jsx";
import {useState} from "react";


function Admin() {
    const { machines } = useLaundry();
    const [searchParams, setSearchParams] = useSearchParams()
    const [machineId, setMachineId] = useState(null);

    const query = searchParams.get('q') ?? '';
    const statusFilter = searchParams.get('status') ?? 'all'
    const sortOrder = searchParams.get('sort') ?? 'asc'

    const updateParam = (key, value, { replace = false } = {}) => {
        const next = new URLSearchParams(searchParams)
        if (!value || value === 'all' || value === 'asc') {
            next.delete(key)
        } else {
            next.set(key, value)
        }
        setSearchParams(next, { replace })
    }

    const filterAndSort = (list) => {
        const normalizedQuery = query.trim().toLowerCase()

        return list.filter((m) => {
                if (statusFilter === 'working' && !m.working) return false
                if (statusFilter === 'broken' && m.working) return false
                if (normalizedQuery !== '') {
                    const matchesNumber = String(m.readableId).includes(normalizedQuery)
                    const matchesNote = (m.note ?? '').toLowerCase().includes(normalizedQuery)
                    if (!matchesNumber && !matchesNote) return false
                }
                return true
            }).sort((a, b) => sortOrder === 'desc'
                    ? b.readableId - a.readableId
                    : a.readableId - b.readableId
            );
    };

    const washers = filterAndSort(machines.filter((m) => m.type === "washer"))
    const dryers = filterAndSort(machines.filter((m) => m.type === "dryer"))

    const onCloseForm = () => setMachineId(null)

    return (
        <>
        <div className='admin-header'>
            <h1>Керування машинами</h1>
            <input type='search' placeholder='Пошук за № або приміткою...' value={query}
                onChange={(e) => updateParam('q', e.target.value, { replace: true })}
            />
            <select value={statusFilter}
                onChange={(e) => updateParam('status', e.target.value)}
            >
                <option value='all'>Усі стани</option>
                <option value='working'>Працюють</option>
                <option value='broken'>Не працюють</option>
            </select>
            <select value={sortOrder}
                onChange={(e) => updateParam('sort', e.target.value)}
            >
                <option value='asc'>Номер: за зростанням</option>
                <option value='desc'>Номер: за спаданням</option>
            </select>
        </div>
        <div className='machines-grid'>
            <div className='machines-container'>
                <h1>Пральні машини</h1>
                <div className='machines-list'>
                    {washers.map((machine) => (
                        <MachineCard key={machine.id} machine={machine} cardType='edit' showFormFor={setMachineId} />
                    ))}
                    <button className='button occupy' onClick={() => setMachineId('new-washer')}>+</button>
                </div>
                {washers.length === 0 && <p>За заданими фільтрами пральних машин не знайдено.</p>}
            </div>

            <div className='machines-container'>
                <h1>Сушильні машини</h1>
                <div className='machines-list'>
                    {dryers.map((machine) => (
                        <MachineCard key={machine.id} machine={machine} cardType='edit' showFormFor={setMachineId} />
                    ))}
                    <button className='button occupy' onClick={() => setMachineId('new-dryer')}>+</button>
                </div>
                {dryers.length === 0 && <p>За заданими фільтрами сушильних машин не знайдено.</p>}
            </div>
        </div>
        <EditMachineForm key={machineId ?? 'closed'} machineId={machineId} onCloseForm={onCloseForm} />
        </>
    )
}

export default Admin;