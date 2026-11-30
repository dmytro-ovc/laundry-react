import { useLaundry } from "../context/LaundryContext.jsx";
import MachineCard from "../components/MachineCard.jsx";
import { useSearchParams } from "react-router-dom";

function AllMachines() {
    const { user, machines } = useLaundry();
    const [searchParams, setSearchParams] = useSearchParams()

    const allowedFilters = ['all', 'free', 'mine', 'queue']
    const rawFilter = searchParams.get('filter')
    const filter = allowedFilters.includes(rawFilter) ? rawFilter : 'all'

    const handleFilterChange = (nextFilter) => {
        const next = new URLSearchParams(searchParams)
        if (nextFilter === 'all') {
            next.delete('filter')
        } else {
            next.set('filter', nextFilter)
        }
        setSearchParams(next)
    };

    const applyFilter = (machine) => {
        switch (filter) {
            case 'free':
                return machine.working && !machine.occupied;
            case 'mine':
                return machine.occupiedBy === user.id;
            case 'queue':
                return machine.queue.includes(user.id);
            default:
                return true;
        }
    };

    const washers = machines.filter(machine => machine.type === "washer" && applyFilter(machine));
    const dryers = machines.filter(machine => machine.type === "dryer" && applyFilter(machine));

    return (
        <>
            <div className='filters-container'>
                <p>Показувати тільки</p>
                <select id='filter-machines'
                    value={filter}
                    onChange={(e) => handleFilterChange(e.target.value)}
                >
                    <option value='all'>Всі машини</option>
                    <option value='free'>Вільні</option>
                    <option value='mine'>Зайняті вами</option>
                    <option value='queue'>В черзі</option>
                </select>
            </div>
            <div className='machines-grid'>
                <div className='machines-container'>
                    <h1>Пральні машини</h1>
                    {washers.length > 0 ?
                        <div className='machines-list'>
                            {washers.map(machine => (
                                <MachineCard key={machine.id} machine={machine} />
                            ))}
                        </div> :
                        <p>За обраним фільтром пральних машин немає.</p>
                    }
                </div>
                <div className='machines-container'>
                    <h1>Сушильні машини</h1>
                    {dryers.length > 0 ?
                        <div className='machines-list'>
                            {dryers.map(machine => (
                                <MachineCard key={machine.id} machine={machine} />
                            ))}
                        </div> :
                        <p>За обраним фільтром сушильних машин немає.</p>
                    }
                </div>
            </div>
        </>
    )
}

export default AllMachines;