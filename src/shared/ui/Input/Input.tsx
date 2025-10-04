"use client";

import React, { InputHTMLAttributes, WheelEvent } from "react";
import cn from "classnames";

import "./index.css";
import { Text } from "../Text";

interface InputsProps {
    value?: string;
    setValue?: React.Dispatch<React.SetStateAction<string>>;
    placeholder?: string;
    title?: string;
    disabled?: boolean;
    wrapperClass?: string;
    isError?: boolean;
    isSuccess?: boolean;
    errorMessage?: string;
    commentText?: string;
    color?: "default" | "white";
    onInputChange?: (value: string) => void;
    children?: React.ReactNode;
}

type InputProps = InputHTMLAttributes<HTMLInputElement> &
    InputsProps & {
        type?: "text" | "password" | "number";
    };

type Props = InputProps;

const Input = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, Props>(
    (
        {
            type = "text",
            value,
            setValue = () => {},
            placeholder,
            title,
            disabled = false,
            isError = false,
            isSuccess = false,
            errorMessage,
            commentText,
            color = "default",
            wrapperClass,
            onInputChange,
            className,
            children,
            ...props
        }: Props,
        ref: React.ForwardedRef<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const handleWheel = (event: WheelEvent<HTMLInputElement>) => {
            event.currentTarget.blur();
        };

        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            let value = e.target.value;

            const numericValue = Number(value);

            if (type === "number" && !isNaN(numericValue)) {
                const min = Number(props.min);
                const max = Number(props.max);

                if (props.min !== undefined && numericValue < min) {
                    value = String(min);
                }
                if (props.max !== undefined && numericValue > max) {
                    value = String(max);
                }
            }

            if (onInputChange) {
                onInputChange(value);
            }

            setValue(value);
        };

        return (
            <div className={cn("inputWrapper", wrapperClass)}>
                {title && (
                    <div className="inputTitleWrapper">
                        {title && <Text variant="text3">{title}</Text>}
                    </div>
                )}

                <div className="inputInner">
                    <input
                        ref={ref as React.Ref<HTMLInputElement>}
                        className={cn("input", `${color}`, className, {
                            disabled: disabled,
                            error: isError,
                            success: isSuccess,
                        })}
                        placeholder={placeholder}
                        type={type}
                        value={value}
                        onWheel={handleWheel}
                        onChange={handleInputChange}
                        {...(props as InputHTMLAttributes<HTMLInputElement>)}
                    />

                    {children && children}
                </div>

                {isError && errorMessage && (
                    <p className="errorMessage">{errorMessage}</p>
                )}

                {commentText && <p className="commentText">{commentText}</p>}
            </div>
        );
    }
);

Input.displayName = "Input";

export default Input;
