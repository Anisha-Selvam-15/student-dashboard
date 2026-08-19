function Button({ children, onClick, variant = "primary", disabled, fullWidth, style }) {
  const variantStyles = {
    primary: {
      background: "var(--primary)",
      color: "white",
    },
    secondary: {
      background: "white",
      color: "var(--primary)",
      border: "1px solid var(--primary)",
    },
    outline: {
      background: "transparent",
      color: "var(--text-primary)",
      border: "1px solid var(--border-medium)",
    },
    danger: {
      background: "var(--error)",
      color: "white",
    },
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...styles.button,
        ...variantStyles[variant],
        width: fullWidth ? "100%" : "auto",
        opacity: disabled ? 0.6 : 1,
        cursor: disabled ? "not-allowed" : "pointer",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled && variant === "primary") {
          e.currentTarget.style.background = "var(--primary-dark)";
          e.currentTarget.style.transform = "translateY(-1px)";
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && variant === "primary") {
          e.currentTarget.style.background = "var(--primary)";
          e.currentTarget.style.transform = "translateY(0)";
        }
      }}
    >
      {children}
    </button>
  );
}

const styles = {
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "0.625rem 1.25rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    borderRadius: "var(--radius-md)",
    border: "none",
    transition: "all var(--transition-base)",
    gap: "0.5rem",
  },
};

export default Button;
