import 'bootstrap-icons/font/bootstrap-icons.css';
import {useLaundry} from "../context/LaundryContext.jsx";

function ActivityCard({ type }) {
    const { user, machines, handleOccupy, handleRelease, handleLeaveQueue } = useLaundry();
    const washers = machines.filter(machine => machine.type === 'washer');
    const dryers = machines.filter(machine => machine.type === 'dryer');

    const hasAvailableWasher = washers.some(washer => !washer.occupied && washer.working);
    const hasAvailableDryer = dryers.some(dryer => !dryer.occupied && dryer.working);

    const occupiedByUser = machines.filter(machine => machine.occupiedBy === user.id);
    const queuedByUser = machines.filter(machine => machine.queue.includes(user.id));

    const getMachineTitle = (machine) => {
        const prefix = machine.type === 'washer' ? 'Пральна' : 'Сушильна';
        return `${prefix} №${machine.readableId}`;
    };

    switch (type) {
        case "quickAccess": {
            return (
                <div className='activity-card'>
                    <h2>Швидкий доступ</h2>
                    {hasAvailableWasher ? (
                        <button className='button occupy full' onClick={() => handleOccupy('washer')}>
                            <i className="bi bi-droplet-fill"></i>
                            Зайняти пральну
                        </button>
                    ) : (
                        <p>Всі пральні машини зайняті.</p>
                    )}
                    {hasAvailableDryer ? (
                        <button className='button occupy full' onClick={() => handleOccupy('dryer')}>
                            <i className="bi bi-sun-fill"></i>
                            Зайняти сушильну
                        </button>
                    ) : (
                        <p>Всі сушильні машини зайняті.</p>
                    )}
                </div>
            );
        }
        case "sessions": {
            return (
                <div className='activity-card'>
                    <h2>Ваші машини</h2>
                    {occupiedByUser.length > 0 ? (
                        occupiedByUser.map(machine => (
                            <div className='machines-entry' key={machine.id}>
                                <p>{getMachineTitle(machine)}</p>
                                <button className='button release' onClick={() => handleRelease(machine.id)}>Звільнити</button>
                            </div>
                        ))
                    ) : (
                        <p>Ви не зайняли жодної машини.</p>
                    )}
                </div>
            );
        }
        case "queue": {
            return (
                <div className='activity-card'>
                    <h2>Черга</h2>
                    {queuedByUser.length > 0 ? (
                        queuedByUser.map(machine => (
                            <div className='machines-entry' key={machine.id}>
                                <p>{getMachineTitle(machine)}</p>
                                <button className='button leave-queue' onClick={() => handleLeaveQueue(machine.id)}>Покинути</button>
                            </div>
                        ))
                    ) : (
                        <p>Ви не стоїте в черзі.</p>
                    )}
                </div>
            );
        }
        default:
            return null;
    }
}

export default ActivityCard;