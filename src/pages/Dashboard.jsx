import ActivityCard from "../components/ActivityCard.jsx";
import { useLaundry } from "../context/LaundryContext.jsx";

function Dashboard() {
    const { user, machines } = useLaundry();

    const washers = machines.filter(machine => machine.type === 'washer');
    const dryers = machines.filter(machine => machine.type === 'dryer');

    const availableWashers = washers.filter(washer => !washer.occupied && washer.working).length;
    const availableDryers = dryers.filter(dryer => !dryer.occupied && dryer.working).length;

    return (
        <>
            <div className='activity-cards-container'>
                <div className='activity-cards'>
                    <ActivityCard type={"quickAccess"} />
                    <ActivityCard type={"sessions"} />
                    <ActivityCard type={"queue"} />
                </div>
            </div>
            <div className='dashboard-info-container'>
                <p>Вітаємо, {user.name}!</p>
                <p>Наразі вільно <b>{availableWashers} пральних</b> та <b>{availableDryers} сушильних</b> машин.</p>
            </div>
        </>
    )
}

export default Dashboard;