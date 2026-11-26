import 'bootstrap-icons/font/bootstrap-icons.css';

function ActivityCard({ type, user, machines, onOccupy, onRelease, onLeaveQueue }) {
    const washers = machines.filter(machine => machine.type === 'washer');
    const dryers = machines.filter(machine => machine.type === 'dryer');

    const hasAvailableWasher = washers.some(washer => !washer.occupied);
    const hasAvailableDryer = dryers.some(dryer => !dryer.occupied);

    const occupiedByUser = machines.filter(machine => machine.occupiedBy === user.id);
    const queuedByUser = machines.filter(machine => user.inQueueIds.includes(machine.id));

    const getMachineTitle = (machine) => {
        const prefix = machine.type === 'washer' ? 'Пральна' : 'Сушильна';
        return `${prefix} №${machine.readableId}`;
    };

    switch (type) {
        case "quickAccess": {
            return (
                <div className='activity-card'>
                    <h2>Швидкий доступ</h2>
                    {hasAvailableWasher && (
                        <button style={{ backgroundColor: "#33769F" }} onClick={() => onOccupy('washer')}>
                            <i className="bi bi-droplet-fill"></i>
                            Зайняти пральну
                        </button>
                    )}
                    {hasAvailableDryer && (
                        <button style={{ backgroundColor: "#9F6633" }} onClick={() => onOccupy('dryer')}>
                            <i className="bi bi-sun-fill"></i>
                            Зайняти сушильну
                        </button>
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
                                <button style={{backgroundColor: "#369F33"}} onClick={() => onRelease(machine.id)}>Звільнити</button>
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
                                <button style={{backgroundColor: "#9f6433"}} onClick={() => onLeaveQueue(machine.id)}>Покинути</button>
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