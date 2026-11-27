function Popup({ message, onClose }) {
    if (!message) return null;

    return (
        <div className="popup-notification">
            <span>{message}</span>
            <button onClick={onClose}>✕</button>
        </div>
    );
}

export default Popup;