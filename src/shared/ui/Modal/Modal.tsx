import React from "react";
import ReactDOM from "react-dom";
import cn from "classnames";

import "./index.css";

import { Cross } from "../../icons";
import { Text } from "../Text";

type Props = {
    value: boolean;
    setValue: (value: boolean) => void;
    title?: string;
    subtitle?: string;
    text?: string;
    size?: "default" | "small";
    onClose?: () => void;
    children: React.ReactNode;
};

const Modal: React.FC<Props> = ({
    value,
    setValue,
    title,
    subtitle,
    text,
    size = "default",
    onClose = () => {},
    children,
}) => {
    const closeModal = () => {
        setValue(false);
        onClose();
    };

    React.useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                closeModal();
            }
        };

        if (value) {
            document.addEventListener("keydown", handleKeyDown);
        }

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [value]);

    if (!value) {
        return <></>;
    }

    return ReactDOM.createPortal(
        <div className="modal__overlay">
            <div className={cn("modal__wrapper", size)}>
                <div className="modal__content">
                    <div className="modal__title--inner">
                        <div className="modal__title--wrapper">
                            {title && <Text variant="h3">{title}</Text>}

                            {subtitle && (
                                <Text variant="text2" className="modal__date">
                                    {subtitle}
                                </Text>
                            )}
                        </div>

                        <button
                            className={cn("modal__cross--button", "button")}
                            onClick={closeModal}
                        >
                            <Cross />
                        </button>
                    </div>

                    {(text || children) && (
                        <div className="modal__text">
                            {text && <Text>{text}</Text>}

                            {children}
                        </div>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
};

export default Modal;
