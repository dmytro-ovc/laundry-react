import ActivityCard from "../components/ActivityCard.jsx";

function Dashboard({ user, machines, onOccupy, onRelease, onLeaveQueue }) {
    const washers = machines.filter(machine => machine.type === 'washer');
    const dryers = machines.filter(machine => machine.type === 'dryer');

    const availableWashers = washers.filter(washer => !washer.occupied).length;
    const availableDryers = dryers.filter(dryer => !dryer.occupied).length;

    return (
        <>
            <div className='activity-cards-container'>
                <ActivityCard type={"quickAccess"} user={user} machines={machines} onOccupy={onOccupy} />
                <ActivityCard type={"sessions"} user={user} machines={machines} onRelease={onRelease} />
                <ActivityCard type={"queue"} user={user} machines={machines} onLeaveQueue={onLeaveQueue} />
            </div>
            <div className='info-container'>
                <p>Вітаємо, {user.name}!</p>
                <p>Наразі вільно <b>{availableWashers} пральних</b> та <b>{availableDryers} сушильних</b> машин.</p>
            </div>
        </>
    )
}

export default Dashboard;