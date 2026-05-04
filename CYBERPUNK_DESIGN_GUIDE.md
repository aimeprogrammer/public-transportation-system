# CYBERPUNK DESIGN SYSTEM - COMPLETE IMPLEMENTATION GUIDE

## 🌟 System Overview

Your Transport Company System now features a complete cyberpunk/neon design theme called **"Neural Transport Network"**. This document provides a comprehensive guide for using and extending the cyberpunk design throughout your application.

---

## 📋 Table of Contents
1. [Color Palette](#color-palette)
2. [Components](#components)
3. [Typography](#typography)
4. [Usage Examples](#usage-examples)
5. [Best Practices](#best-practices)
6. [Extending the Theme](#extending-the-theme)

---

## 🎨 Color Palette

### Primary Colors
```css
--cyber-primary: #00f3ff;      /* Neon Cyan - Main accent */
--cyber-secondary: #b026ff;    /* Neon Purple - Secondary accent */
--cyber-success: #00ff9d;      /* Neon Green - Success/Positive */
--cyber-warning: #ffb300;      /* Neon Amber - Warning/Caution */
--cyber-danger: #ff3a3a;       /* Neon Red - Error/Danger */
--cyber-info: #00d4ff;         /* Bright Cyan - Information */
```

### Background Colors
```css
--cyber-background: #0a0e1a;   /* Void Dark - Page background */
--cyber-cardBg: #131829;       /* Matrix Black - Card/Panel background */
--cyber-border: #1e2438;       /* Cyber Border - Subtle dividers */
```

### Text Colors
```css
--cyber-textPrimary: #e0e5f0;  /* Ghost White - Main text */
--cyber-textSecondary: #8892b0; /* Steel Blue - Secondary text */
```

### Effects
```css
--cyber-glow: rgba(0, 243, 255, 0.5); /* Primary glow effect */
--cyber-glow-primary: 0 0 20px var(--cyber-primary);
--cyber-glow-secondary: 0 0 20px var(--cyber-secondary);
--cyber-glow-success: 0 0 20px var(--cyber-success);
--cyber-glow-danger: 0 0 20px var(--cyber-danger);
```

---

## 🧩 Component Usage

### 1. **Cyber Cards** - For content containers
```jsx
<div className="cyber-card">
  <div className="cyber-panel p-4">
    {/* Your content */}
  </div>
</div>
```

Features:
- Gradient background
- Neon border with glow
- Blur backdrop filter
- Hover lift effect

### 2. **Cyber Buttons** - For interactions
```jsx
<button className="cyber-btn cyber-btn-primary">
  Action
</button>

<button className="cyber-btn cyber-btn-success">
  Confirm
</button>

<button className="cyber-btn cyber-btn-danger">
  Delete
</button>
```

Variants:
- `.cyber-btn` - Primary (cyan)
- `.cyber-btn-success` - Success (green)
- `.cyber-btn-danger` - Danger (red)
- `.cyber-btn-warning` - Warning (amber)

### 3. **Cyber Tables** - For data display
```jsx
<table className="cyber-table">
  <thead>
    <tr>
      <th>Column 1</th>
      <th>Column 2</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Data 1</td>
      <td>Data 2</td>
    </tr>
  </tbody>
</table>
```

### 4. **Cyber Forms** - For input
```jsx
<input type="text" className="cyber-form-control" />
<select className="cyber-form-control">
  <option>Option</option>
</select>
```

### 5. **Cyber Badges** - For labels/tags
```jsx
<span className="cyber-badge">Default</span>
<span className="cyber-badge cyber-badge-success">Success</span>
<span className="cyber-badge cyber-badge-danger">Danger</span>
```

### 6. **Cyber Progress Bars** - For progress indication
```jsx
<div className="cyber-progress">
  <div className="progress-bar" style={{width: '65%'}}></div>
</div>
```

### 7. **Cyber Modals** - For dialogs
```jsx
<div className="modal cyber-modal">
  <div className="modal-content">
    <div className="modal-header">
      <h5 className="modal-title">Title</h5>
    </div>
    <div className="modal-body">Content</div>
  </div>
</div>
```

---

## 🔤 Typography

### Fonts Used
- **Titles/Headers**: `'Orbitron'` - Futuristic, angular
- **Body Text**: `'Rajdhani'` - Modern, clean, monospace-like

### Text Effects

#### Neon Glow Text
```jsx
<h1 className="neon-glow">Glowing Title</h1>
```
CSS:
```css
.neon-glow {
  color: var(--cyber-primary);
  text-shadow: 0 0 10px var(--cyber-glow);
}
```

#### Glitch Effect
```jsx
<h2 className="glitch-text">Glitch Title</h2>
```

#### Gradient Text
```jsx
<h1 style={{
  background: 'linear-gradient(135deg, var(--cyber-primary), var(--cyber-secondary))',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  backgroundClip: 'text'
}}>
  Gradient Text
</h1>
```

---

## 💡 Usage Examples

### Example 1: Login/Registration Page Structure
```jsx
import { useCyberpunkTheme } from '../../context/ThemeContext';
import './MyPage.css';

const MyPage = () => {
  const { theme } = useCyberpunkTheme();
  
  return (
    <div className="my-container">
      <Container className="d-flex align-items-center justify-content-center min-vh-100">
        <div className="cyber-card cyberpunk-glow">
          <div className="cyber-panel p-5">
            <h1 className="cyberpunk-brand-title glitch-text">Title</h1>
            {/* Form content */}
          </div>
        </div>
      </Container>
    </div>
  );
};
```

### Example 2: Dashboard Table
```jsx
<div className="cyber-card">
  <div className="cyber-panel p-4">
    <h2>Data Table</h2>
    <table className="cyber-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Name</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>#001</td>
          <td>John Doe</td>
          <td>
            <span className="cyber-badge cyber-badge-success">Active</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</div>
```

### Example 3: Alert/Notification
```jsx
<Alert variant="danger" className="cyber-alert-danger">
  <FontAwesomeIcon icon={faExclamationTriangle} className="me-2" />
  <strong>Error!</strong> Something went wrong.
</Alert>

<Alert variant="success" className="cyber-alert-success">
  <FontAwesomeIcon icon={faCheckCircle} className="me-2" />
  <strong>Success!</strong> Operation completed.
</Alert>
```

### Example 4: Form Section
```jsx
<Form.Group className="cyber-form-group mb-4">
  <Form.Label className="cyber-label neon-label mb-2">
    <FontAwesomeIcon icon={faUser} className="me-2 cyber-icon-primary" />
    Label Text
  </Form.Label>
  <div className="input-group cyber-input-group cyberpunk-input-glow">
    <span className="input-group-text cyberpunk-icon-bg">
      <FontAwesomeIcon icon={faUser} className="cyber-icon-glow" />
    </span>
    <Form.Control
      type="text"
      placeholder="Placeholder..."
      className="cyber-form-control cyberpunk-neon-input"
      required
    />
  </div>
</Form.Group>
```

---

## ✅ Best Practices

### 1. **Color Usage**
- Use `--cyber-primary` for main interactive elements
- Use `--cyber-secondary` for important secondary actions
- Use status colors (`success`, `danger`, `warning`) appropriately
- Limit the number of accent colors in a single section

### 2. **Spacing**
Use predefined spacing variables:
```css
--cyber-spacing-xs: 0.5rem;  /* Tight */
--cyber-spacing-sm: 1rem;    /* Comfortable */
--cyber-spacing-md: 1.5rem;  /* Normal */
--cyber-spacing-lg: 2rem;    /* Generous */
--cyber-spacing-xl: 3rem;    /* Large sections */
```

### 3. **Typography Hierarchy**
```
H1 (Brand): Orbitron 900, 48px
H2 (Section): Orbitron 700, 32px
H3 (Subsection): Orbitron 700, 24px
Body: Rajdhani 400, 16px
Small: Rajdhani 400, 14px
```

### 4. **Animation Guidelines**
- Keep animations under 0.5s for interactions
- Use `cubic-bezier(0.23, 1, 0.320, 1)` for smooth easing
- Prefer transform/opacity over other properties
- Respect `prefers-reduced-motion` preference

### 5. **Accessibility**
- Maintain color contrast ratios
- Include icon labels for icon-only buttons
- Use semantic HTML
- Provide loading/disabled states

### 6. **Responsive Design**
```css
/* Mobile: max-width 576px */
/* Tablet: max-width 768px */
/* Desktop: min-width 768px */

@media (max-width: 768px) {
  /* Mobile adjustments */
}
```

---

## 🚀 Extending the Theme

### 1. **Create a New Themed Component**
```jsx
// MyComponent.jsx
import { useCyberpunkTheme } from '../context/ThemeContext';
import './MyComponent.css';

const MyComponent = () => {
  const { theme } = useCyberpunkTheme();
  
  return (
    <div className="my-component" style={{
      borderColor: theme.primary,
      boxShadow: `0 0 20px ${theme.primary}`
    }}>
      Content
    </div>
  );
};
```

### 2. **Add Custom CSS Classes**
```css
/* MyComponent.css */
.my-component {
  background: linear-gradient(135deg, var(--cyber-cardBg) 0%, rgba(19, 24, 41, 0.8) 100%);
  border: 1px solid var(--cyber-border);
  border-radius: 12px;
  padding: var(--cyber-spacing-md);
}

.my-component:hover {
  box-shadow: 0 0 30px var(--cyber-glow);
  transform: translateY(-2px);
}
```

### 3. **Modify Theme Colors**
Edit `context/ThemeContext.js`:
```javascript
export const CyberpunkTheme = {
  primary: '#00f3ff',
  // ... modify as needed
};
```

---

## 📱 Responsive Breakpoints

```css
/* Mobile First */
/* Small phones: < 480px */
/* Phones: 480px - 576px */
/* Tablets: 576px - 768px */
/* Large tablets: 768px - 992px */
/* Desktops: 992px - 1200px */
/* Large desktops: > 1200px */
```

---

## 🎯 Key Design Principles

1. **Neon Aesthetic** - Bright, glowing colors on dark backgrounds
2. **Futuristic** - Angular, tech-forward typography and borders
3. **Accessible** - High contrast, readable text
4. **Smooth** - Fluid animations and transitions
5. **Consistent** - Uniform color and spacing usage
6. **Responsive** - Works on all screen sizes

---

## 🔧 Troubleshooting

### Neon Glow Not Showing?
Ensure you're using:
```css
text-shadow: 0 0 10px var(--cyber-glow);
box-shadow: 0 0 20px rgba(0, 243, 255, 0.5);
```

### Colors Look Washed Out?
Check that:
- Background is dark enough (use `--cyber-background`)
- You're using the full neon color (not transparent)
- No white overlays are reducing saturation

### Fonts Not Loading?
Ensure the Google Fonts import is at the top of `index.css`:
```css
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');
```

---

## 📚 Resources

- **Fonts**: Google Fonts - Orbitron & Rajdhani
- **Icons**: FontAwesome Free
- **Framework**: React + Bootstrap 5
- **Theme**: Custom CSS Variables

---

## ✨ Features Implemented

✅ Login page with cyberpunk design
✅ RegisterDriver page with step indicator
✅ RegisterCompany page with corporate theme
✅ Global cyberpunk CSS variables
✅ Neon glow effects and animations
✅ Responsive design for all screens
✅ Accessibility features
✅ Dark mode optimized colors

---

**Ready to customize? Start by editing the color palette in `context/ThemeContext.js` or adding new themed components!**
