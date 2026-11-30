import { Routes, Route, Navigate } from 'react-router-dom';
import { useLaundry } from "./context/LaundryContext.jsx";
import Popup from "./components/Popup.jsx";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AllMachines from "./pages/AllMachines.jsx";
import History from "./pages/History.jsx";
import Info from "./pages/Info.jsx";
import Admin from "./pages/Admin.jsx";
import UnknownPage from "./pages/UnknownPage.jsx";
import MachineDetails from "./pages/MachineDetails.jsx";

function Root() {
    const { user, popupMessage, setPopupMessage, isLoading, error, reload } = useLaundry();

    if (isLoading) {
        return (
            <div className="preload">
                <p>Завантаження даних...</p>
            </div>
        )
    }

    if (error) {
        return (
            <div className="preload">
                <p className="error">{error}</p>
                <button className="button occupy" onClick={reload}>Повторити</button>
            </div>
        )
    }

    return (
        <>
        <Navbar isAdmin={user.isAdmin}/>
        <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/machines">
                <Route index element={<AllMachines />} />
                <Route path=":machineId" element={<MachineDetails />} />
            </Route>
            <Route path="/history" element={<History />} />
            <Route path="/info" element={<Info />} />
            <Route path="/admin" element={user.isAdmin ? <Admin /> : <Navigate to="/" replace />} />

            <Route path="*" element={<UnknownPage />} />
        </Routes>
        <Popup message={popupMessage} onClose={() => setPopupMessage(null)} />
        </>
    )
}

export default Root;