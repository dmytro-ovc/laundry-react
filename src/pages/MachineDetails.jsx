import { Link, useParams } from "react-router-dom";
import { useLaundry } from "../context/LaundryContext.jsx";
import washer from '../assets/washer.svg'
import dryer from '../assets/dryer.svg'
import {parseTime} from "../utils/parseTime.js";

function MachineDetails() {
    const { machineId } = useParams()
    const laundry = useLaundry()

    const machine = laundry.machines.find((m) => String(m.id) === machineId)

    if (!machine) {
        return (
            <div className="machine-details">
                <h1>Машину не знайдено</h1>
                <Link to="/machines">Повернутися до списку машин</Link>
            </div>
        );
    }

    const typeLabel = machine.type === "washer" ? "Пральна машина" : "Сушильна машина"
    const image = machine.type === "washer" ? washer : dryer
    const machineHistory = (laundry.history || []).filter(
        (entry) => String(entry.machineId) === String(machine.id)
    );

    return (
        <>
        <div className="machine-details">
            <h1>{typeLabel} №{machine.readableId}</h1>
            <img src={image} alt={typeLabel} style={{ width: 96, height: 96 }} />
            <p>
                <b>Стан:</b>{' '}
                {!machine.working ? 'Не працює' : machine.occupied ? 'Зайнята' : 'Вільна'}
            </p>
            <p><b>У черзі:</b> {machine.queue.length} осіб</p>

            {machine.working && (
                <div>
                    {!machine.occupied ? (
                        <button className="button occupy" onClick={() => laundry.handleOccupy(machine.type, machine.id)}>
                            Зайняти
                        </button>
                    ) : machine.occupiedBy === laundry.user.id ? (
                        <button className="button release" onClick={() => laundry.handleRelease(machine.id)}>
                            Звільнити
                        </button>
                    ) : machine.queue.includes(laundry.user.id) ? (
                        <button className="button leave-queue" onClick={() => laundry.handleLeaveQueue(machine.id)}>
                            Покинути чергу
                        </button>
                    ) : (
                        <button className="button join-queue" onClick={() => laundry.handleJoinQueue(machine.id)}>
                            Стати в чергу ({machine.queue.length})
                        </button>
                    )}
                </div>
            )}

            <h2>Історія використання</h2>
            {machineHistory.length === 0 ? (
                <p>Для цієї машини ще немає записів у історії.</p>
            ) : (
                <ul>
                    {machineHistory.slice(0, 5).map((entry, index) => {
                        const parsed = parseTime(entry)
                        return (
                            <li key={`${entry.userId}-${entry.dateBegin}-${index}`}>
                                {laundry.getUserName(entry.userId)}: {parsed.dateStr} {parsed.timeRange}
                            </li>
                        )
                    })}
                </ul>
            )}

            <p>
                <Link to="/machines">Назад до списку машин</Link>
            </p>
        </div>
        </>
    )
}

export default MachineDetails