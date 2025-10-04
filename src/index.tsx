import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";

import { DnDProvider } from "./context/DnDContext";
import { DiagramProvider } from "./context/DiagramContext";

const root = ReactDOM.createRoot(
    document.getElementById("root") as HTMLElement
);
root.render(
    <DiagramProvider>
        <DnDProvider>
            <App />
        </DnDProvider>
    </DiagramProvider>
);
