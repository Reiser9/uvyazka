import React, { ButtonHTMLAttributes } from "react";
import cn from "classnames";

import "./index.css";

type Props = {
    full?: boolean;
    children: React.ReactNode;
    disabled?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const Button: React.FC<Props> = ({
    full = false,
    disabled = false,
    children,
    ...props
}) => {
    if (disabled) {
        return (
            <button
                className={cn("button", "default__button", {
                    w100: full,
                    disabled: disabled,
                })}
            >
                {children}
            </button>
        );
    }

    return (
        <button
            className={cn("button", "default__button", {
                w100: full,
                disabled: disabled,
            })}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
