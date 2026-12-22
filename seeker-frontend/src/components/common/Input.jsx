import { forwardRef, useState } from "react";
import clsx from "clsx";
import { FiEye, FiEyeOff } from "react-icons/fi";

const Input = forwardRef(
  ({ id, label, icon: Icon, error, type = "text", ...rest }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === "password";

    return (
      <div className={clsx("field", error && "field--error")}>
        <label htmlFor={id}>{label}</label>
        <div
          className={clsx(
            "field__control",
            Icon && "field__control--icon",
            isPassword && "field__control--toggle",
          )}
        >
          {Icon && <Icon className="field__icon" aria-hidden="true" />}
          <input
            id={id}
            ref={ref}
            type={isPassword && showPassword ? "text" : type}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              className="field__toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          )}
        </div>
        {error && (
          <p id={`${id}-error`} className="field-error">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
