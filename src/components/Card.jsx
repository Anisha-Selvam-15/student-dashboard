function Card({ children, onClick, hover, style }) {
  return (
    <div
      onClick={onClick}
      style={{
        ...styles.card,
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (hover && onClick) {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.boxShadow = "var(--shadow-lg)";
        }
      }}
      onMouseLeave={(e) => {
        if (hover && onClick) {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "var(--shadow-sm)";
        }
      }}
    >
      {children}
    </div>
  );
}

const styles = {
  card: {
    background: "white",
    borderRadius: "var(--radius-lg)",
    padding: "1.5rem",
    boxShadow: "var(--shadow-sm)",
    border: "1px solid var(--border-light)",
    transition: "all var(--transition-base)",
  },
};

export default Card;
