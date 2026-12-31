import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "../stock-board.module.css";

type ActionButtonVariant = "danger" | "default" | "primary";

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
  variant?: ActionButtonVariant;
};

const VARIANT_CLASS: Record<ActionButtonVariant, string> = {
  danger: styles.dangerButton,
  default: "",
  primary: styles.primaryButton,
};

function joinClassNames(...classNames: Array<string | undefined>) {
  return classNames.filter(Boolean).join(" ");
}

export function ActionButton({
  children,
  className,
  icon,
  type = "button",
  variant = "default",
  ...props
}: ActionButtonProps) {
  return (
    <button className={joinClassNames(styles.iconTextButton, VARIANT_CLASS[variant], className)} type={type} {...props}>
      {icon}
      {children}
    </button>
  );
}
