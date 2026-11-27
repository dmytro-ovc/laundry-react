import { useLaundry } from "../context/LaundryContext.jsx";
import washer from '../assets/washer.svg'
import dryer from '../assets/dryer.svg'

function MachineCard({ machine }) {
    const { user, handleOccupy, handleRelease, handleLeaveQueue, handleJoinQueue } = useLaundry();
    const image = machine.type === "washer" ? washer : dryer

    let status, button
    if (!machine.occupied) {
        status = "Вільна"
        button = <button className='button occupy full' onClick={() => handleOccupy(machine.type, machine.id)}>Зайняти</button>
    }
    else if (machine.occupiedBy === user.id) {
        status = "Зайнята вами"
        button = <button className='button release full' onClick={() => handleRelease(machine.id)}>Звільнити</button>
    }
    else if (machine.queue.includes(user.id)) {
        status = `Ви в черзі (${machine.queue.length})`
        button = <button className='button leave-queue full' onClick={() => handleLeaveQueue(machine.id)}>Покинути</button>
    }
    else {
        status = 'Зайнята'
        button = <button className='button join-queue full' onClick={() => handleJoinQueue(machine.id)}>В чергу ({machine.queue.length})</button>
    }

    return (
        <>
        <div className="machine-card">
            <h2>№{machine.readableId}</h2>
            <img src={image} alt={"Пральна машина"} width={"150px"}/>
            <p><b>{status}</b></p>
            {button}
        </div>
        </>
    )
}

export default MachineCard;