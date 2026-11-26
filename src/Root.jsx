import {useState} from "react";
import initialMachines from "./data/machines.json";
import initialUser from "./data/userinfo.json";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function Root({}) {
    const [machines, setMachines] = useState(initialMachines.list);
    const [user, setUser] = useState(initialUser);

    const handleOccupy = (type) => {
        const freeMachine = machines.find(m => m.type === type && !m.occupied);
        if (!freeMachine) return;

        setMachines(prevMachines =>
            prevMachines.map(m =>
                m.id === freeMachine.id
                    ? { ...m, occupied: true, occupiedBy: user.id }
                    : m
            )
        );
    };

    const handleRelease = (machineId) => {
        setMachines(prevMachines =>
            prevMachines.map(m =>
                m.id === machineId
                    ? { ...m, occupied: false, occupiedBy: null }
                    : m
            )
        );
    };

    const handleLeaveQueue = (machineId) => {
        setUser(prevUser => ({
            ...prevUser,
            inQueueIds: prevUser.inQueueIds.filter(id => id !== machineId)
        }));
        setMachines(prevMachines =>
            prevMachines.map(m =>
                m.id === machineId
                    ? { ...m, queue: m.queue.filter(id => id !== user.id) }
                    : m
            )
        );
    };

    return (
        <>
        <Navbar isAdmin={user.isAdmin}/>
        <Dashboard user={user} machines={machines} onOccupy={handleOccupy} onRelease={handleRelease} onLeaveQueue={handleLeaveQueue} />
        </>
    )
}

export default Root;