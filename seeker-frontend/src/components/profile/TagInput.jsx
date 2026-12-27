import { useRef, useState } from "react";
import clsx from "clsx";
import { FiX } from "react-icons/fi";

const TagInput = ({
  id,
  label,
  value = [],
  onChange,
  placeholder,
  hint,
  error,
  max = 50,
}) => {
  const [draft, setDraft] = useState("");
  const inputRef = useRef(null);

  const addTag = (text) => {
    const tag = text.trim().toLowerCase();
    setDraft("");
    if (!tag || value.includes(tag) || value.length >= max) return;
    onChange([...value, tag]);
  };

  const removeTag = (tag) => onChange(value.filter((item) => item !== tag));

  const handleChange = (e) => {
    const next = e.target.value;
    if (next.endsWith(",")) addTag(next.slice(0, -1));
    else setDraft(next);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag(draft);
    } else if (e.key === "Backspace" && !draft && value.length) {
      removeTag(value[value.length - 1]);
    }
  };

  return (
    <div className="tag-field">
      <label htmlFor={id} className="profile-field__label">
        {label}
      </label>
      <div
        className={clsx("tag-field__box", error && "tag-field__box--error")}
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((tag) => (
          <span key={tag} className="tag">
            {tag}
            <button
              type="button"
              className="tag__remove"
              onClick={() => removeTag(tag)}
              aria-label={`Remove ${tag}`}
            >
              <FiX />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={() => addTag(draft)}
          placeholder={value.length ? "" : placeholder}
          className="tag-field__input"
          aria-describedby={hint ? `${id}-hint` : undefined}
        />
      </div>
      {error ? (
        <p className="field-error">{error}</p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="tag-field__hint">
            {hint}
          </p>
        )
      )}
    </div>
  );
};

export default TagInput;
