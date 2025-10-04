import React from "react";

import "./index.css";

import { Source, Consumer, Book, Import, Export, Node } from "../../shared/icons";
import { Button } from "../../shared/ui/Button";
import { Modal } from "../../shared/ui/Modal";
import { PIPES } from "../../consts/PIPES";
import { useDnD } from "../../context/DnDContext";
import { useDiagram } from "../../context/DiagramContext";
import SolutionLog from "./SolutionLog";

const Sidebar = () => {
    const [constsModal, setConstsModal] = React.useState(false);
    const [solutionLogModal, setSolutionLogModal] = React.useState(false);

    const { setType } = useDnD() || {};
    const { edges, nodes, exportDiagram, importDiagram } = useDiagram() || {};
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const onDragStart = (
        event: React.DragEvent<HTMLButtonElement>,
        nodeType: string
    ) => {
        setType && setType(nodeType);
        event.dataTransfer.effectAllowed = "move";
    };

    const importDiagramFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (file) {
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }

            if (!!nodes?.length || !!edges?.length) {
                const confirmValue = window.confirm(
                    "При импорте предыдущая диаграмма удалится, подтвердить действие?"
                );

                if (!confirmValue) return;
            }

            importDiagram && importDiagram(file);
        }
    };

    return (
        <>
            <div className="sidebar">
                <div className="sidebar__logo--inner">
                    <img
                        src="./assets/img/logo.svg"
                        alt="logo"
                        className="sidebar__logo"
                    />
                </div>

                <div className="sidebar__items">
                    <button
                        className="button sidebar__item"
                        onDragStart={(event) => onDragStart(event, "source")}
                        draggable
                    >
                        <Source />
                        Источник
                    </button>

                    <button
                        className="button sidebar__item"
                        onDragStart={(event) => onDragStart(event, "node")}
                        draggable
                    >
                        <Node />
                        Узел
                    </button>

                    <button
                        className="button sidebar__item"
                        onDragStart={(event) => onDragStart(event, "consumer")}
                        draggable
                    >
                        <Consumer />
                        Потребитель
                    </button>
                </div>

                <div className="sidebar__bottom">
                    <input
                        type="file"
                        accept="application/json"
                        onChange={importDiagramFile}
                        id="importDiagram"
                        ref={fileInputRef}
                    />

                    <label
                        htmlFor="importDiagram"
                        className="button default__button w100"
                    >
                        <Import />
                        Импорт
                    </label>

                    <Button
                        full
                        onClick={exportDiagram}
                        disabled={!edges?.length && !nodes?.length}
                    >
                        <Export />
                        Экспорт
                    </Button>

                    <Button full onClick={() => setConstsModal(true)}>
                        <Book />
                        Константы
                    </Button>

                    <button className="sidebarSolutionLogButton" onClick={() => setSolutionLogModal(true)}>
                        Ход решения
                    </button>
                </div>
            </div>

            <Modal
                title="Константы"
                value={constsModal}
                setValue={setConstsModal}
            >
                <div className="pipesItems">
                    {PIPES.map((data, key) => (
                        <p key={key} className="pipesItem"><span>{key + 1}</span> {data.name}</p>
                    ))}
                </div>
            </Modal>

            <Modal
                title="Ход решения"
                value={solutionLogModal}
                setValue={setSolutionLogModal}
            >
                <SolutionLog />
            </Modal>
        </>
    );
};

export default Sidebar;
