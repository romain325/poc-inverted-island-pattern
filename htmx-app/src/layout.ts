export function renderLayout(content: string, activeTab: string = 'spells') {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>D&D 5e API Explorer - HTMX</title>
  <link rel="stylesheet" href="/pico/pico.min.css">
  <link rel="stylesheet" href="/style.css">
  <script src="/htmx/htmx.min.js"></script>
</head>
<body>
  <div id="app">
    <header class="app-header">
      <h1>D&D 5e API Explorer</h1>
    </header>

    <nav class="nav-tabs">
      <button class="${activeTab === 'spells' ? 'active' : ''}" 
              hx-get="/tab/spells" 
              hx-target="#main-content" 
              hx-swap="innerHTML">
        ⚡ Spells
      </button>
      <button class="${activeTab === 'monsters' ? 'active' : ''}" 
              hx-get="/tab/monsters" 
              hx-target="#main-content" 
              hx-swap="innerHTML">
        🐉 Monsters
      </button>
      <button class="${activeTab === 'classes' ? 'active' : ''}" 
              hx-get="/tab/classes" 
              hx-target="#main-content" 
              hx-swap="innerHTML">
        ⚔️ Classes
      </button>
      <button class="${activeTab === 'equipment' ? 'active' : ''}" 
              hx-get="/tab/equipment" 
              hx-target="#main-content" 
              hx-swap="innerHTML">
        🛡️ Equipment
      </button>
      <button class="${activeTab === 'races' ? 'active' : ''}" 
              hx-get="/tab/races" 
              hx-target="#main-content" 
              hx-swap="innerHTML">
        👤 Races
      </button>
      <button class="${activeTab === 'feats' ? 'active' : ''}" 
              hx-get="/tab/feats" 
              hx-target="#main-content" 
              hx-swap="innerHTML">
        🌟 Feats
      </button>
    </nav>

    <div id="main-content">
      ${content}
    </div>

    <footer class="app-footer">
      Data from D&D 5e API
    </footer>
  </div>
</body>
</html>
  `
}
