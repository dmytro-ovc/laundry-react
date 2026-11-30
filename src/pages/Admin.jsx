import {useLaundry} from "../context/LaundryContext.jsx";
import MachineCard from "../components/MachineCard.jsx";
import EditMachineForm from "../components/EditMachineForm.jsx";
import {useState} from "react";


function Admin() {
    const { user, machines } = useLaundry();

    const washers = machines.filter(machine => machine.type === "washer");
    const dryers = machines.filter(machine => machine.type === "dryer");

    const [machineId, setMachineId] = useState(null);

    const onCloseForm = () => {
        setMachineId(null);
    }

    return (
        <>
        <div className='admin-header'>
            <h1>Керування машинами</h1>
        </div>
        <div className='machines-grid'>
            <div className='machines-container'>
                <h1>Пральні машини</h1>
                <div className='machines-list'>
                    {washers.map(machine => <MachineCard machine={machine} cardType='edit' showFormFor={setMachineId} />)}
                    <button className='button occupy' onClick={() => setMachineId('new-washer')}>+</button>
                </div>
            </div>
            <div className='machines-container'>
                <h1>Сушильні машини</h1>
                <div className='machines-list'>
                    {dryers.map(machine => <MachineCard machine={machine} cardType='edit' showFormFor={setMachineId} />)}
                    <button className='button occupy' onClick={() => setMachineId('new-dryer')}>+</button>
                </div>
            </div>
        </div>
        <EditMachineForm machineId={machineId} onCloseForm={onCloseForm}/>
        </>
    )
}

export default Admin;