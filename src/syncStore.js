const BASE = "http://localhost:5000/api";

export async function saveData(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  try {
    await fetch(`${BASE}/${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value),
    });
  } catch {}
}

export async function loadDataRaw(key) {
  try {
    const res = await fetch(`${BASE}/${key}`);
    if (res.ok) {
      const data = await res.json();
      if (data !== null) {
        try { localStorage.setItem(key, JSON.stringify(data)); } catch {}
        return data;
      }
    }
  } catch {}
  try { return JSON.parse(localStorage.getItem(key)); } catch {}
  return null;
}

export async function loadData(key) {
  const data = await loadDataRaw(key);
  return Array.isArray(data) ? data : [];
}

export async function loadFromServer(key) {
  try {
    const res = await fetch(`${BASE}/${key}`);
    if (res.ok) {
      const data = await res.json();
      return data; // null if not set yet
    }
  } catch {}
  return null;
}

export function startPolling(key, setter, raw = false) {
  let active = true;

  const fetch_data = async () => {
    if (!active) return;
    try {
      // always fetch from server only — never fall back to localStorage
      const res = await fetch(`${BASE}/${key}`);
      if (res.ok) {
        const data = await res.json();
        if (active && data !== null) setter(data);
      }
    } catch {}
  };

  fetch_data();
  const interval = setInterval(fetch_data, 3000);
  return () => {
    active = false;
    clearInterval(interval);
  };
}
