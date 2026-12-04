import { useLaundry } from "../context/LaundryContext.jsx";
import { parseTime } from "../utils/parseTime.js";

function HistoryCard({ entry }) {
    const laundry = useLaundry();
    const machine = laundry.machines.find(m => m.id === entry.machineId)
    if (!machine) return null
    const title = machine.type === 'washer' ? 'Пральна' : 'Сушильна'
    const time = parseTime(entry);

    return (
        <>
        <div className="history-card">
            <p><b>{title} №{machine.readableId}</b></p>
            <p className='timerange'>{time.dateStr}, {time.timeRange} ({time.durationText})</p>
            <p className='history-card-username'>{laundry.getUserName(entry.userId)}</p>
        </div>
        </>
    )
}

export default HistoryCard;