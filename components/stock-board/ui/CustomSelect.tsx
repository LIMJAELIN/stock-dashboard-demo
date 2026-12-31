"use client";

import { ChevronDown } from "lucide-react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";
import styles from "../stock-board.module.css";

type SelectOption = {
  label: string;
  value: string;
};

type CustomSelectProps = {
  ariaLabel: string;
  compact?: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
  options: SelectOption[];
  value: string;
  variant?: "default" | "pill";
};

export function CustomSelect({
  ariaLabel,
  compact = false,
  disabled = false,
  onChange,
  options,
  value,
  variant = "default",
}: CustomSelectProps) {
  const listboxId = useId();
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value) ?? options[0];
  const selectedIndex = Math.max(
    options.findIndex((option) => option.value === selectedOption?.value),
    0,
  );

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    window.addEventListener("pointerdown", closeOnOutsideClick);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("pointerdown", closeOnOutsideClick);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const selectOption = (index: number) => {
    if (disabled) {
      return;
    }

    const option = options[index];

    if (!option) {
      return;
    }

    onChange(option.value);
    setOpen(false);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled || options.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (open ? (index + 1) % options.length : selectedIndex));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => (open ? (index - 1 + options.length) % options.length : selectedIndex));
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex(options.length - 1);
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (open) {
        selectOption(activeIndex);
        return;
      }

      setOpen(true);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div className={styles.customSelect} onKeyDown={handleKeyDown} ref={rootRef}>
      <button
        aria-controls={open ? listboxId : undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className={`${styles.customSelectButton} ${variant === "pill" ? styles.customSelectPill : ""} ${
          compact ? styles.customSelectCompact : ""
        }`}
        disabled={disabled}
        onClick={() => {
          if (disabled) {
            return;
          }

          setActiveIndex(selectedIndex);
          setOpen((current) => !current);
        }}
        type="button"
      >
        <span>{selectedOption?.label}</span>
        <ChevronDown aria-hidden size={14} />
      </button>

      {open && (
        <div className={styles.customSelectMenu} id={listboxId} role="listbox">
          {options.map((option, index) => (
            <button
              aria-selected={option.value === value}
              className={`${styles.customSelectOption} ${
                option.value === value ? styles.customSelectOptionActive : ""
              } ${activeIndex === index ? styles.customSelectOptionFocused : ""}`}
              id={`${listboxId}-${index}`}
              key={option.value}
              onClick={() => {
                selectOption(index);
              }}
              onMouseEnter={() => setActiveIndex(index)}
              role="option"
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
