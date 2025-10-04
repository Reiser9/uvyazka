import { createContext, useContext, useState } from "react";

type DndContextProps = {
    type: string | null;
    setType: React.Dispatch<React.SetStateAction<string | null>>;
};

const DnDContext = createContext<DndContextProps | null>(null);

export const DnDProvider = ({ children }: { children: React.ReactNode }) => {
    const [type, setType] = useState<string | null>(null);

    return (
        <DnDContext.Provider value={{ type, setType }}>
            {children}
        </DnDContext.Provider>
    );
};

export default DnDContext;

export const useDnD = () => {
    return useContext(DnDContext);
};
