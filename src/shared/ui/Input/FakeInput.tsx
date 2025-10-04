"use client";

import React from "react";
import cn from "classnames";

import "./index.css";

import { Text } from "../Text";

type Props = {
    value?: string;
    title?: string;
    disabled?: boolean;
    wrapperClass?: string;
    isError?: boolean;
    errorMessage?: string;
    commentText?: string;
    color?: "default" | "white";
    className?: string;
    children?: React.ReactNode;
};

const FakeInput: React.FC<Props> = ({
    value,
    title,
    disabled,
    wrapperClass,
    isError,
    errorMessage,
    commentText,
    color = "default",
    className,
    children,
}) => {
    return (
        <div className={cn("inputWrapper", wrapperClass)}>
            {title && (
                <div className="inputTitleWrapper">
                    {title && <Text variant="text3">{title}</Text>}
                </div>
            )}

            <div className="inputInner">
                <div
                    className={cn("input", `${color}`, className, {
                        "disabled": disabled,
                        "error": isError,
                    })}
                >
                    {value}
                </div>

                {children && children}
            </div>

            {isError && errorMessage && (
                <p className="errorMessage">{errorMessage}</p>
            )}

            {commentText && <p className="commentText">{commentText}</p>}
        </div>
    );
};

export default FakeInput;
