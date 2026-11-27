import { useLaundry } from "../context/LaundryContext.jsx";
import MachineCard from "../components/MachineCard.jsx";
import { useState } from "react";

function AllMachines() {
    const { user, machines } = useLaundry();
    const [filter, setFilter] = useState('all');

    const applyFilter = (machine) => {
        switch (filter) {
            case 'free':
                return !machine.occupied;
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
                <p>Показувати: </p>
                <select id='filter-machines' onChange={(e) => setFilter(e.target.value)}>
                    <option value='all'>Всі машини</option>
                    <option value='free'>Тільки вільні</option>
                    <option value='mine'>Тільки зайняті вами</option>
                    <option value='queue'>Тільки в черзі</option>
                </select>
            </div>
            <div className='machines-grid'>
                <div className='machines-container'>
                    <h1>Пральні машини</h1>
                    {washers.length > 0 ?
                        <div className='machines-list'>
                            {washers.map(machine => <MachineCard machine={machine} />)}
                        </div> :
                        <p>За обраним фільтром пральних машин немає.</p>
                    }
                </div>
                <div className='machines-container'>
                    <h1>Сушильні машини</h1>
                    {dryers.length > 0 ?
                        <div className='machines-list'>
                            {dryers.map(machine => <MachineCard machine={machine} />)}
                        </div> :
                        <p>За обраним фільтром сушильних машин немає.</p>
                    }
                </div>
            </div>
        </>
    )
}

export default AllMachines;