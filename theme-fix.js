import fs from 'fs';
import path from 'path';
const files = [
  'src/components/admin/PlanEntrenamiento.jsx',
  'src/ComponentesAdmin/EntrenamientoFlash.jsx'
];
const replacements = [
  {from: 'background: "#151e2c"', to: 'background: "var(--surface)"'},
  {from: 'background: "#172032"', to: 'background: "var(--surface-muted)"'},
  {from: 'background: "#131a1f"', to: 'background: "var(--surface-strong)"'},
  {from: 'background: "#141414"', to: 'background: "var(--surface)"'},
  {from: 'background: "#0c0c0c"', to: 'background: "var(--surface-strong)"'},
  {from: 'background: "#101010"', to: 'background: "var(--surface-strong)"'},
  {from: 'background: "#1e1e1e"', to: 'background: "var(--surface)"'},
  {from: 'background: "#1a1a1a"', to: 'background: "var(--surface)"'},
  {from: 'background: "#1c1c1c"', to: 'background: "var(--surface)"'},
  {from: 'background: "#222"', to: 'background: "var(--surface)"'},
  {from: 'border: "1px solid #23334c"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #23324a"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #252525"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #282828"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #1f324f"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #16385e"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #2e4f2e"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #2b4d79"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #6e4f1f"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #3a1a1a"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #1f3d35"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #2a4a2a"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #23334c"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #23324a"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #1e1e1e"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #222"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #191919"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'border: "1px solid #23334c"', to: 'border: "1px solid var(--surface-border)"'},
  {from: 'background: "#c8390a"', to: 'background: "var(--accent-orange)"'},
  {from: 'background: "#4caf50"', to: 'background: "var(--accent-green)"'},
  {from: 'background: "#5b9bd5"', to: 'background: "var(--accent-blue)"'},
  {from: 'background: "#d97706"', to: 'background: "var(--accent-orange)"'},
  {from: 'background: "#2e7d32"', to: 'background: "var(--accent-green)"'},
  {from: 'background: "#274f7d"', to: 'background: "var(--accent-blue)"'},
  {from: 'background: "#7a4a00"', to: 'background: "var(--accent-warning)"'},
  {from: 'background: "#f2b151"', to: 'background: "var(--accent-warning)"'},
  {from: 'background: "#e35f60"', to: 'background: "var(--accent-danger)"'},
  {from: 'background: "#1a0d0d"', to: 'background: "rgba(229, 95, 96, 0.12)"'},
  {from: 'background: "#1c1c1c"', to: 'background: "var(--surface)"'},
  {from: 'background: "#5f0c0c"', to: 'background: "var(--accent-danger)"'},
  {from: 'background: "#121212"', to: 'background: "var(--surface-strong)"'},
  {from: 'border: `1px solid ${danger ? "#3a1515" : "#282828"}`', to: 'border: `1px solid ${danger ? "rgba(229, 95, 96, 0.2)" : "var(--surface-border)"}`'},
  {from: 'color: "#9aa4b4"', to: 'color: "var(--text-muted)"'},
  {from: 'color: "#8594a8"', to: 'color: "var(--text-secondary)"'},
  {from: 'color: "#cdd4e0"', to: 'color: "var(--text-primary)"'},
  {from: 'color: "#d3dce8"', to: 'color: "var(--text-primary)"'},
  {from: 'color: "#eee"', to: 'color: "var(--text-primary)"'},
  {from: 'color: "#fff"', to: 'color: "var(--text-primary)"'},
  {from: 'color: "#f0f0f0"', to: 'color: "var(--text-primary)"'},
  {from: 'color: "#333"', to: 'color: "var(--text-muted)"'},
  {from: 'color: "#444"', to: 'color: "var(--text-muted)"'},
  {from: 'color: "#2a2a2a"', to: 'color: "var(--text-muted)"'},
  {from: 'color: "#282828"', to: 'color: "var(--text-muted)"'},
  {from: 'color: "#383838"', to: 'color: "var(--text-muted)"'},
  {from: 'color: "#a5d6a7"', to: 'color: "var(--accent-green)"'},
  {from: 'color: "#a5d6ff"', to: 'color: "var(--accent-blue)"'},
  {from: 'color: "#f7c159"', to: 'color: "var(--accent-warning)"'},
  {from: 'color: "#e8a020"', to: 'color: "var(--accent-warning)"'},
  {from: 'color: "#d05555"', to: 'color: "var(--accent-danger)"'},
  {from: 'color: "#e0e0e0"', to: 'color: "var(--text-primary)"'}
];
files.forEach((relPath) => {
  const filePath = path.resolve(relPath);
  let content = fs.readFileSync(filePath, 'utf8');
  replacements.forEach(({from, to}) => {
    const count = content.split(from).length - 1;
    if (count === 0) return;
    content = content.split(from).join(to);
    console.log(`${relPath}: replaced ${count} occurrences of ${from}`);
  });
  fs.writeFileSync(filePath, content, 'utf8');
});
