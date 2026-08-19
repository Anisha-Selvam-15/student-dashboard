function PageContainer({ children, title, subtitle }) {
  return (
    <div style={styles.page}>
      <div style={styles.container}>
        {(title || subtitle) && (
          <div style={styles.header}>
            {title && <h1 style={styles.title}>{title}</h1>}
            {subtitle && <p style={styles.subtitle}>{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "calc(100vh - 4.5rem)",
    background: "var(--bg-secondary)",
    padding: "2rem 1rem",
  },
  container: {
    maxWidth: "1280px",
    margin: "0 auto",
  },
  header: {
    marginBottom: "2rem",
  },
  title: {
    fontSize: "1.875rem",
    fontWeight: 700,
    color: "var(--text-primary)",
    marginBottom: "0.5rem",
  },
  subtitle: {
    fontSize: "1rem",
    color: "var(--text-secondary)",
  },
};

export default PageContainer;
