import { Link } from "react-router-dom";
import { useLaundry } from "../context/LaundryContext.jsx";
import washer from '../assets/washer.svg'
import dryer from '../assets/dryer.svg'

function MachineCard({ machine, cardType, showFormFor }) {
    const laundry = useLaundry();
    const image = machine.type === "washer" ? washer : dryer

    let status, button
    if (cardType === 'edit') {
        status = !machine.working ? 'Не працює' : machine.occupied ? 'Зайнята' : 'Вільна'
        button = <button className='button edit full' onClick={() => showFormFor(machine.id)}>Редагувати</button>
    } else {
        if (!machine.working) {
            status = "Не працює"
            button = <button className='button full' disabled>Недоступна</button>
        }
        else if (!machine.occupied) {
            status = "Вільна"
            button = <button className='button occupy full' onClick={() => laundry.handleOccupy(machine.type, machine.id)}>Зайняти</button>
        }
        else if (machine.occupiedBy === laundry.user.id) {
            status = "Зайнята вами"
            button = <button className='button release full' onClick={() => laundry.handleRelease(machine.id)}>Звільнити</button>
        }
        else if (machine.queue.includes(laundry.user.id)) {
            status = `Ви в черзі (${machine.queue.indexOf(laundry.user.id) + 1})`
            button = <button className='button leave-queue full' onClick={() => laundry.handleLeaveQueue(machine.id)}>Покинути</button>
        }
        else {
            status = 'Зайнята'
            button = <button className='button join-queue full' onClick={() => laundry.handleJoinQueue(machine.id)}>В чергу ({machine.queue.length})</button>
        }
    }

    return (
        <>
        <div className="machine-card">
            <h2>
            <Link to={`/machines/${encodeURIComponent(machine.id)}`}>
                №{machine.readableId}
            </Link>
            </h2>
            <img src={image} alt={machine.type === "washer" ? "Пральна машина" : "Сушильна машина"} />
            <p><b>{status}</b></p>
            {button}
        </div>
        </>
    )
}

export default MachineCard;