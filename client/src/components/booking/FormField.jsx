import { useId } from "react";
import { CircleAlert } from "lucide-react";

export default function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder,
  options = [],
  required = false,
  error,
  hint,
  fullWidth = false,
  disabled = false,
  ...rest
}) {
  const id = useId();

  const inputProps = {
    id,
    name,
    value: value ?? "",

    onChange: (event) =>
      onChange(event.target.value),

    placeholder,
    required,
    disabled,

    "aria-invalid": Boolean(error),

    "aria-describedby": error
      ? `${id}-error`
      : hint
        ? `${id}-hint`
        : undefined,

    ...rest,

    className:
      `booking-input ${
        error ? "booking-input-error" : ""
      }`,
  };

  return (
    <div
      className={`booking-field ${
        fullWidth ? "booking-field-full" : ""
      }`}
    >
      <label htmlFor={id}>
        {label}

        {required && (
          <span className="required-mark">
            *
          </span>
        )}
      </label>

      {type === "select" ? (
        <select {...inputProps}>
          <option value="">
            {placeholder || "Select an option"}
          </option>

          {options.map((option) => {
            const item =
              typeof option === "string"
                ? {
                    label: option,
                    value: option,
                  }
                : option;

            return (
              <option
                key={item.value}
                value={item.value}
              >
                {item.label}
              </option>
            );
          })}
        </select>
      ) : type === "textarea" ? (
        <textarea
          {...inputProps}
          rows={3}
        />
      ) : (
        <input
          {...inputProps}
          type={type}
        />
      )}

      {error && (
        <span
          className="field-error"
          id={`${id}-error`}
        >
          <CircleAlert size={13} />
          {error}
        </span>
      )}

      {!error && hint && (
        <span
          className="field-hint"
          id={`${id}-hint`}
        >
          {hint}
        </span>
      )}
    </div>
  );
}