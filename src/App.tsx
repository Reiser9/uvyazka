import { ReactFlowProvider } from "@xyflow/react";

import { ContentScreen, Sidebar } from "./widgets";

// Сделать возможность скачать картинку со структурой

const App = () => {
    return (
        <ReactFlowProvider>
            <div className="main">
                <Sidebar />

                <ContentScreen />
            </div>
        </ReactFlowProvider>
    );
};

export default App;
