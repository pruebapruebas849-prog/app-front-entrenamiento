from pathlib import Path

replacements = [
    # PlanEntrenamiento replacements
    ('background: "#1a6b3a"', 'background: "var(--accent-green)"'),
    ('color: "#e35f60"', 'color: "var(--accent-danger)"'),
    ('color: "#7d8fa3"', 'color: "var(--text-muted)"'),
    ('borderTop: "1px solid #1f324f"', 'borderTop: "1px solid var(--surface-border)"'),
    ('color: "#f2b151"', 'color: "var(--accent-warning)"'),
    ('background: "#1f3d35"', 'background: "var(--surface-strong)"'),
    ('color: "#4caf50"', 'color: "var(--accent-green)"'),
    ('background: "#16385e"', 'background: "var(--surface-strong)"'),
    ('color: "#5b9bd5"', 'color: "var(--accent-blue)"'),
    ('borderColor: "#4caf50"', 'borderColor: "var(--accent-green)"'),
    ('color: "#ddd"', 'color: "var(--text-primary)"'),
    ('color: "#151e2c"', 'color: "var(--text-primary)"'),
    ('color: "#444"', 'color: "var(--text-secondary)"'),
    ('color: "#e0e0e0"', 'color: "var(--text-primary)"'),
    ('color: "#383838"', 'color: "var(--text-muted)"'),
    ('background: "#121a24"', 'background: "var(--surface)"'),
    ('background: "#141414"', 'background: "var(--surface)"'),
    ('border: "1px solid #1e1e1e"', 'border: "1px solid var(--surface-border)"'),
    ('background: "#101010"', 'background: "var(--surface-strong)"'),
    ('border: "1px solid #252525"', 'border: "1px solid var(--surface-border)"'),
    ('background: "#1e1e1e"', 'background: "var(--surface-strong)"'),
    ('border: "1px solid #282828"', 'border: "1px solid var(--surface-border)"'),
    ('border: "1px dashed #1e1e1e"', 'border: "1px dashed var(--surface-border)"'),
    ('borderTop: "1px solid #172032"', 'borderTop: "1px solid var(--surface-border)"'),
    ('color: "#23324a"', 'color: "var(--text-muted)"'),
    ('color: "#23334c"', 'color: "var(--text-muted)"'),
    ('color: "#404040"', 'color: "var(--text-muted)"'),
    ('color: "#282828"', 'color: "var(--text-muted)"'),
    ('color: "#8594a8"', 'color: "var(--text-muted)"'),
    ('background: "#d97706"', 'background: "var(--accent-warning)"'),
    ('background: "linear-gradient(135deg,#d97706,#a02808)"', 'background: "linear-gradient(135deg,var(--accent-warning),#a02808)"'),
    ('color: "#eee"', 'color: "var(--text-primary)"'),

    # EntrenamientoFlash specific replacements
    ('#9aa4b48aa', '#9aa4b4'),
    ('color: "#4a4a4a"', 'color: "var(--text-secondary)"'),
    ('fill="#444"', 'fill="var(--text-muted)"'),
    ('color: item.Duracion ? "#e8a020" : "#23324a"', 'color: item.Duracion ? "var(--accent-warning)" : "var(--text-muted)"'),
    ('borderTop: idx === 0 ? "none" : "1px solid #191919"', 'borderTop: idx === 0 ? "none" : "1px solid var(--surface-border)"'),
    ('background: idx % 2 === 0 ? "#141414" : "#121212"', 'background: idx % 2 === 0 ? "var(--surface)" : "var(--surface-strong)"'),
    ('color: "#282828"', 'color: "var(--text-muted)"'),
    ('background: "#141414"', 'background: "var(--surface)"'),
    ('background: "#1e1e1e"', 'background: "var(--surface-strong)"'),
    ('background: "#1f324f"', 'background: "var(--surface-strong)"'),
    ('color: "#e0e0e0"', 'color: "var(--text-primary)"'),
    ('background: "#1e1e1e"', 'background: "var(--surface-strong)"'),
    ('background: "#252525"', 'background: "var(--surface-border)"'),
    ('color: "#23334c"', 'color: "var(--text-muted)"'),
]

files = [Path('src/components/admin/EntrenamientoFlash.jsx'), Path('src/components/admin/PlanEntrenamiento.jsx')]

for f in files:
    text = f.read_text(encoding='utf-8')
    original = text
    for old, new in replacements:
        if old in text:
            text = text.replace(old, new)
    if text != original:
        f.write_text(text, encoding='utf-8')
        print(f'Updated {f}')
