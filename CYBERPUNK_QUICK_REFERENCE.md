# 🎯 CYBERPUNK QUICK REFERENCE

## Color Variables (Use in CSS)
```css
--cyber-primary: #00f3ff         /* Neon Cyan */
--cyber-secondary: #b026ff       /* Neon Purple */
--cyber-success: #00ff9d         /* Neon Green */
--cyber-danger: #ff3a3a          /* Neon Red */
--cyber-warning: #ffb300         /* Neon Amber */
--cyber-info: #00d4ff            /* Bright Cyan */
--cyber-background: #0a0e1a      /* Void Dark */
--cyber-cardBg: #131829          /* Matrix Black */
--cyber-border: #1e2438          /* Cyber Border */
--cyber-textPrimary: #e0e5f0     /* Ghost White */
--cyber-textSecondary: #8892b0   /* Steel Blue */
```

## CSS Classes - Copy & Paste

### Containers
```jsx
<div className="cyber-card">
  <div className="cyber-panel p-4">
    Content
  </div>
</div>
```

### Buttons
```jsx
<button className="cyber-btn">Default</button>
<button className="cyber-btn cyber-btn-success">Success</button>
<button className="cyber-btn cyber-btn-danger">Delete</button>
<button className="cyber-btn cyber-btn-warning">Warning</button>
```

### Form Controls
```jsx
<input type="text" className="cyber-form-control" />
<select className="cyber-form-control">
  <option>Option</option>
</select>
<textarea className="cyber-form-control"></textarea>
```

### Tables
```jsx
<table className="cyber-table">
  <thead><tr><th>Header</th></tr></thead>
  <tbody><tr><td>Data</td></tr></tbody>
</table>
```

### Badges
```jsx
<span className="cyber-badge">Default</span>
<span className="cyber-badge cyber-badge-success">Success</span>
<span className="cyber-badge cyber-badge-danger">Danger</span>
```

### Text Effects
```jsx
<h1 className="neon-glow">Glowing Text</h1>
<h2 className="glitch-text">Glitch Effect</h2>
```

### Alerts
```jsx
<div className="cyber-alert-success mb-3">Success message</div>
<div className="cyber-alert-danger mb-3">Error message</div>
```

### Progress Bar
```jsx
<div className="cyber-progress">
  <div className="progress-bar" style={{width: '50%'}}></div>
</div>
```

## Typography Classes
```css
font-family: 'Orbitron'    /* Titles - futuristic */
font-family: 'Rajdhani'    /* Body - modern monospace */
```

## Form Group Pattern (Recommended)
```jsx
<Form.Group className="cyber-form-group mb-4">
  <Form.Label className="cyber-label neon-label mb-2">
    <FontAwesomeIcon icon={faUser} className="me-2 cyber-icon-primary" />
    Label
  </Form.Label>
  <div className="input-group cyber-input-group cyberpunk-input-glow">
    <span className="input-group-text cyberpunk-icon-bg">
      <FontAwesomeIcon icon={faUser} className="cyber-icon-glow" />
    </span>
    <Form.Control
      className="cyber-form-control cyberpunk-neon-input"
      placeholder="Type here..."
      required
    />
  </div>
</Form.Group>
```

## Using Theme in Component
```jsx
import { useCyberpunkTheme } from '../../context/ThemeContext';

const MyComponent = () => {
  const { theme } = useCyberpunkTheme();
  return (
    <div style={{color: theme.primary}}>
      Styled with dynamic theme
    </div>
  );
};
```

## Common Patterns

### Card with Title
```jsx
<div className="cyber-card">
  <div className="cyber-panel p-5">
    <h3 className="neon-glow mb-4">Title</h3>
    Content here
  </div>
</div>
```

### Button Group
```jsx
<div className="d-flex gap-2">
  <button className="cyber-btn cyber-btn-primary">Primary</button>
  <button className="cyber-btn cyber-btn-secondary">Secondary</button>
</div>
```

### Alert Box
```jsx
<Alert variant="info" className="cyber-alert-info">
  <FontAwesomeIcon icon={faInfoCircle} className="me-2" />
  Information message
</Alert>
```

### Data Card with Badge
```jsx
<div className="cyber-card">
  <div className="cyber-panel p-3">
    <div className="d-flex justify-content-between align-items-center">
      <h6>Item Name</h6>
      <span className="cyber-badge cyber-badge-success">Active</span>
    </div>
  </div>
</div>
```

## Spacing Variables
```css
--cyber-spacing-xs: 0.5rem   /* 8px */
--cyber-spacing-sm: 1rem     /* 16px */
--cyber-spacing-md: 1.5rem   /* 24px */
--cyber-spacing-lg: 2rem     /* 32px */
--cyber-spacing-xl: 3rem     /* 48px */
```

## Glow Effects
```css
box-shadow: 0 0 20px var(--cyber-primary);     /* Cyan glow */
box-shadow: 0 0 20px var(--cyber-secondary);   /* Purple glow */
box-shadow: 0 0 20px var(--cyber-success);     /* Green glow */
box-shadow: 0 0 20px var(--cyber-danger);      /* Red glow */

text-shadow: 0 0 10px var(--cyber-glow);       /* Text glow */
```

## Hover Effects
```css
/* Lift effect */
transform: translateY(-4px);

/* Glow increase */
box-shadow: 0 20px 40px rgba(0, 243, 255, 0.25);

/* Scale effect */
transform: scale(1.02);
```

## Animations
```css
/* Smooth transition */
transition: all 0.3s ease;

/* Spring animation */
transition: all 0.4s cubic-bezier(0.23, 1, 0.320, 1);

/* Custom animation */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

animation: pulse 2s ease-in-out infinite;
```

## Responsive Breakpoints
```css
/* Mobile */
@media (max-width: 576px) { }

/* Tablet */
@media (max-width: 768px) { }

/* Desktop */
@media (min-width: 1200px) { }
```

## Import Statements
```jsx
// Use cyberpunk theme
import { useCyberpunkTheme } from '../context/ThemeContext';

// Use CSS file
import './MyComponent.css';

// Common imports
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faLock, faTimes } from '@fortawesome/free-solid-svg-icons';
```

## Files to Reference
- **Colors**: `client/src/context/ThemeContext.js`
- **Global CSS**: `client/src/index.css`
- **App CSS**: `client/src/App.css`
- **Design Guide**: `CYBERPUNK_DESIGN_GUIDE.md`
- **Example - Login**: `client/src/components/auth/Login.jsx`
- **Example - Register Driver**: `client/src/components/auth/RegisterDriver.jsx`
- **Example - Register Company**: `client/src/components/auth/RegisterCompany.jsx`

## Pro Tips

✨ Always use theme variables instead of hardcoding colors
✨ Combine multiple glow effects for dramatic impact
✨ Use icons to enhance form labels
✨ Keep animations under 500ms for responsiveness
✨ Test on dark backgrounds to verify glow effects
✨ Use Orbitron for bold headlines, Rajdhani for body
✨ Add `cyberpunk-glow` class for automatic card glowing
✨ Use `neon-glow` class for text effects
✨ Wrap long pages with animations for visual interest

---

**Keep this file bookmarked for quick reference while developing! 🚀**
