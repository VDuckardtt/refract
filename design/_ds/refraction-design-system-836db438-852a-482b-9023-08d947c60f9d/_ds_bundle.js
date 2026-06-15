/* @ds-bundle: {"format":3,"namespace":"RefractionDesignSystem_836db4","components":[{"name":"Button","sourcePath":"components/actions/Button.jsx"},{"name":"Badge","sourcePath":"components/display/Badge.jsx"},{"name":"Card","sourcePath":"components/display/Card.jsx"},{"name":"ProgressBar","sourcePath":"components/display/ProgressBar.jsx"},{"name":"StatusDot","sourcePath":"components/display/StatusDot.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Segmented","sourcePath":"components/forms/Segmented.jsx"},{"name":"Slider","sourcePath":"components/forms/Slider.jsx"},{"name":"Stepper","sourcePath":"components/forms/Stepper.jsx"},{"name":"Toggle","sourcePath":"components/forms/Toggle.jsx"}],"sourceHashes":{"components/actions/Button.jsx":"032d449f3575","components/display/Badge.jsx":"c1e5f102800b","components/display/Card.jsx":"89189f454cd3","components/display/ProgressBar.jsx":"a49f31451145","components/display/StatusDot.jsx":"b5200bfb9eef","components/forms/Input.jsx":"699e73a3cbb3","components/forms/Segmented.jsx":"11c5bf5d6031","components/forms/Slider.jsx":"6034a666d260","components/forms/Stepper.jsx":"2626a1990d50","components/forms/Toggle.jsx":"cf9a619e0e28"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.RefractionDesignSystem_836db4 = window.RefractionDesignSystem_836db4 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/actions/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// Refraction Design System — Button component
const STYLES = `
.rfr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-family: var(--font-primary);
  font-weight: 500;
  font-size: 14px;
  line-height: 1.4;
  border-radius: var(--radius-btn);
  border: 1px solid transparent;
  cursor: pointer;
  transition: box-shadow 0.15s ease, background 0.15s ease,
              border-color 0.15s ease, transform 0.1s ease, opacity 0.15s ease;
  padding: var(--padding-btn-default-v) var(--padding-btn-default-h);
  white-space: nowrap;
  user-select: none;
  outline: none;
  text-decoration: none;
}
.rfr-btn:focus-visible { box-shadow: var(--glow-focus); }
.rfr-btn:disabled      { opacity: 0.38; cursor: not-allowed; pointer-events: none; }
.rfr-btn--sm           { padding: var(--padding-btn-sm-v) var(--padding-btn-sm-h); font-size: 13px; }

/* Primary */
.rfr-btn--primary {
  background: var(--brand-gradient);
  color: var(--text-on-brand);
  box-shadow: var(--glow-brand);
}
.rfr-btn--primary:not(:disabled):hover  { box-shadow: 0 0 0 1px rgba(75,138,240,0.6), 0 4px 32px rgba(75,138,240,0.4); }
.rfr-btn--primary:not(:disabled):active { transform: scale(0.975); }

/* Secondary */
.rfr-btn--secondary {
  background: transparent;
  color: var(--text-primary);
  border-color: var(--border-default);
}
.rfr-btn--secondary:not(:disabled):hover  { background: var(--bg-overlay); border-color: var(--border-strong); }
.rfr-btn--secondary:not(:disabled):active { transform: scale(0.975); }

/* Ghost */
.rfr-btn--ghost {
  background: transparent;
  color: var(--color-interactive);
  border-color: transparent;
}
.rfr-btn--ghost:not(:disabled):hover  { color: var(--color-interactive-hover); background: rgba(75,138,240,0.08); }
.rfr-btn--ghost:not(:disabled):active { transform: scale(0.975); }

/* Danger */
.rfr-btn--danger {
  background: transparent;
  color: var(--color-danger);
  border-color: rgba(248,113,113,0.4);
}
.rfr-btn--danger:not(:disabled):hover  { background: var(--color-danger-bg); border-color: rgba(248,113,113,0.65); }
.rfr-btn--danger:not(:disabled):active { transform: scale(0.975); }
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-button-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function Button({
  children,
  variant = 'primary',
  size,
  disabled = false,
  onClick,
  type = 'button',
  className = '',
  style,
  ...rest
}) {
  React.useEffect(injectStyles, []);
  const cls = ['rfr-btn', `rfr-btn--${variant}`, size === 'sm' || size === 'small' ? 'rfr-btn--sm' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("button", _extends({
    className: cls,
    disabled: disabled,
    onClick: onClick,
    type: type,
    style: style
  }, rest), children);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/actions/Button.jsx", error: String((e && e.message) || e) }); }

// components/display/Badge.jsx
try { (() => {
const STYLES = `
.rfr-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: var(--radius-full);
  padding: 3px 10px;
  font-family: var(--font-primary);
  font-size: var(--type-caption-size);
  font-weight: 500;
  letter-spacing: var(--type-caption-tracking);
  white-space: nowrap;
  user-select: none;
}
.rfr-badge--success  { background: var(--color-success-bg);  color: var(--color-success); }
.rfr-badge--warning  { background: var(--color-warning-bg);  color: var(--color-warning); }
.rfr-badge--danger   { background: var(--color-danger-bg);   color: var(--color-danger); }
.rfr-badge--info     { background: var(--color-info-bg);     color: var(--color-info); }
.rfr-badge--neutral  { background: var(--color-neutral-bg);  color: var(--color-neutral); }
.rfr-badge--brand    { background: rgba(75,138,240,0.14);    color: var(--color-blue); }
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-badge-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function Badge({
  children,
  variant = 'neutral',
  className = '',
  style
}) {
  React.useEffect(injectStyles, []);
  return /*#__PURE__*/React.createElement("span", {
    className: `rfr-badge rfr-badge--${variant} ${className}`,
    style: style
  }, children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Badge.jsx", error: String((e && e.message) || e) }); }

// components/display/Card.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const STYLES = `
.rfr-card {
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-card);
  padding: var(--padding-card);
  box-shadow: var(--shadow-md);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  position: relative;
}
.rfr-card--hoverable:hover {
  border-color: var(--border-default);
  box-shadow: var(--glow-brand);
}
.rfr-card--lg {
  border-radius: var(--radius-card-lg);
}
.rfr-card--flat {
  box-shadow: none;
}
.rfr-card--glass {
  background: var(--bg-glass-color);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-color: var(--border-default);
}
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-card-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function Card({
  children,
  variant = 'default',
  hoverable = false,
  onClick,
  className = '',
  style,
  ...rest
}) {
  React.useEffect(injectStyles, []);
  const cls = ['rfr-card', variant === 'lg' ? 'rfr-card--lg' : '', variant === 'flat' ? 'rfr-card--flat' : '', variant === 'glass' ? 'rfr-card--glass' : '', hoverable || onClick ? 'rfr-card--hoverable' : '', onClick ? 'rfr-card--clickable' : '', className].filter(Boolean).join(' ');
  return /*#__PURE__*/React.createElement("div", _extends({
    className: cls,
    onClick: onClick,
    style: {
      cursor: onClick ? 'pointer' : undefined,
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { Card });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/Card.jsx", error: String((e && e.message) || e) }); }

// components/display/ProgressBar.jsx
try { (() => {
const STYLES = `
.rfr-progress { display: flex; flex-direction: column; gap: 6px; }
.rfr-progress-label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.rfr-progress-label {
  font-family: var(--font-primary);
  font-size: var(--type-caption-size);
  color: var(--text-secondary);
}
.rfr-progress-pct {
  font-family: var(--font-mono);
  font-size: var(--type-mono-sm-size);
  color: var(--text-tertiary);
}
.rfr-progress-track {
  width: 100%;
  height: 4px;
  border-radius: var(--radius-full);
  background: var(--palette-progress-track);
  overflow: hidden;
}
.rfr-progress-fill {
  height: 100%;
  border-radius: var(--radius-full);
  background: var(--brand-gradient);
  transition: width 0.3s ease;
}
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-progress-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function ProgressBar({
  value = 0,
  max = 100,
  label,
  showPercent = false,
  className = '',
  style
}) {
  React.useEffect(injectStyles, []);
  const pct = Math.min(100, Math.max(0, value / max * 100));
  return /*#__PURE__*/React.createElement("div", {
    className: `rfr-progress ${className}`,
    role: "progressbar",
    "aria-valuenow": value,
    "aria-valuemin": 0,
    "aria-valuemax": max,
    style: style
  }, (label || showPercent) && /*#__PURE__*/React.createElement("div", {
    className: "rfr-progress-label-row"
  }, label && /*#__PURE__*/React.createElement("span", {
    className: "rfr-progress-label"
  }, label), showPercent && /*#__PURE__*/React.createElement("span", {
    className: "rfr-progress-pct"
  }, Math.round(pct), "%")), /*#__PURE__*/React.createElement("div", {
    className: "rfr-progress-track"
  }, /*#__PURE__*/React.createElement("div", {
    className: "rfr-progress-fill",
    style: {
      width: `${pct}%`
    }
  })));
}
Object.assign(__ds_scope, { ProgressBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/ProgressBar.jsx", error: String((e && e.message) || e) }); }

// components/display/StatusDot.jsx
try { (() => {
const STYLES = `
.rfr-dot {
  display: inline-block;
  width: 8px; height: 8px;
  border-radius: var(--radius-full);
  flex-shrink: 0;
  transition: background 0.2s ease, box-shadow 0.2s ease;
}
.rfr-dot--active {
  background: var(--palette-status-dot-active);
  box-shadow: var(--glow-status-dot);
}
.rfr-dot--inactive { background: var(--palette-status-dot-off); }
.rfr-dot--warning  { background: var(--color-warning); box-shadow: 0 0 6px rgba(251,191,36,0.5); }
.rfr-dot--danger   { background: var(--color-danger);  box-shadow: 0 0 6px rgba(248,113,113,0.5); }
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-statusdot-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function StatusDot({
  status = 'inactive',
  className = '',
  style
}) {
  React.useEffect(injectStyles, []);
  return /*#__PURE__*/React.createElement("span", {
    className: `rfr-dot rfr-dot--${status} ${className}`,
    role: "img",
    "aria-label": status,
    style: style
  });
}
Object.assign(__ds_scope, { StatusDot });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/display/StatusDot.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const STYLES = `
.rfr-input-wrap { display: flex; flex-direction: column; gap: 6px; }
.rfr-input-label {
  font-family: var(--font-primary);
  font-size: var(--type-caption-size);
  font-weight: var(--type-caption-weight);
  letter-spacing: var(--type-caption-tracking);
  color: var(--text-secondary);
  user-select: none;
}
.rfr-input {
  width: 100%;
  box-sizing: border-box;
  font-family: var(--font-primary);
  font-size: var(--type-body-md-size);
  font-weight: 400;
  color: var(--text-primary);
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-input);
  padding: 9px 12px;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  caret-color: var(--color-interactive);
}
.rfr-input::placeholder { color: var(--text-tertiary); }
.rfr-input:hover:not(:disabled):not(:focus) { border-color: var(--border-default); }
.rfr-input:focus {
  border-color: var(--border-strong);
  box-shadow: var(--glow-focus);
}
.rfr-input:disabled { opacity: 0.38; cursor: not-allowed; }
.rfr-input--error { border-color: rgba(248,113,113,0.6) !important; }
.rfr-input--error:focus { box-shadow: 0 0 0 3px rgba(248,113,113,0.25) !important; }
.rfr-input-hint {
  font-family: var(--font-primary);
  font-size: var(--type-caption-size);
  color: var(--text-tertiary);
  margin-top: 2px;
}
.rfr-input-hint--error { color: var(--color-danger); }
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-input-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function Input({
  label,
  hint,
  error,
  disabled = false,
  placeholder,
  value,
  defaultValue,
  onChange,
  type = 'text',
  className = '',
  id,
  ...rest
}) {
  React.useEffect(injectStyles, []);
  const inputId = id || (label ? `rfr-input-${label.toLowerCase().replace(/\s+/g, '-')}` : undefined);
  return /*#__PURE__*/React.createElement("div", {
    className: `rfr-input-wrap ${className}`
  }, label && /*#__PURE__*/React.createElement("label", {
    className: "rfr-input-label",
    htmlFor: inputId
  }, label), /*#__PURE__*/React.createElement("input", _extends({
    id: inputId,
    className: `rfr-input${error ? ' rfr-input--error' : ''}`,
    type: type,
    placeholder: placeholder,
    value: value,
    defaultValue: defaultValue,
    disabled: disabled,
    onChange: onChange
  }, rest)), (hint || error) && /*#__PURE__*/React.createElement("span", {
    className: `rfr-input-hint${error ? ' rfr-input-hint--error' : ''}`
  }, error || hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Segmented.jsx
try { (() => {
const STYLES = `
.rfr-seg {
  display: inline-flex;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-input);
  padding: 3px;
  gap: 2px;
}
.rfr-seg-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 5px 12px;
  border-radius: var(--radius-chip);
  font-family: var(--font-primary);
  font-size: var(--type-body-sm-size);
  font-weight: 400;
  color: var(--text-secondary);
  cursor: pointer;
  user-select: none;
  transition: background 0.12s ease, color 0.12s ease, font-weight 0.12s ease;
  white-space: nowrap;
  border: none;
  background: transparent;
  outline: none;
}
.rfr-seg-item:hover:not(.rfr-seg-item--active) {
  color: var(--text-primary);
  background: rgba(75,138,240,0.06);
}
.rfr-seg-item--active {
  background: var(--bg-overlay);
  color: var(--text-primary);
  font-weight: 500;
}
.rfr-seg--disabled { opacity: 0.38; pointer-events: none; }
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-segmented-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function Segmented({
  options = [],
  value,
  onChange,
  disabled = false,
  className = ''
}) {
  React.useEffect(injectStyles, []);
  return /*#__PURE__*/React.createElement("div", {
    className: `rfr-seg${disabled ? ' rfr-seg--disabled' : ''} ${className}`,
    role: "group"
  }, options.map(opt => {
    const optVal = typeof opt === 'string' ? opt : opt.value;
    const optLabel = typeof opt === 'string' ? opt : opt.label;
    const active = optVal === value;
    return /*#__PURE__*/React.createElement("button", {
      key: optVal,
      type: "button",
      className: `rfr-seg-item${active ? ' rfr-seg-item--active' : ''}`,
      onClick: () => !disabled && onChange && onChange(optVal),
      "aria-pressed": active
    }, optLabel);
  }));
}
Object.assign(__ds_scope, { Segmented });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Segmented.jsx", error: String((e && e.message) || e) }); }

// components/forms/Slider.jsx
try { (() => {
const STYLES = `
.rfr-slider-wrap { display: flex; flex-direction: column; gap: 6px; }
.rfr-slider-label {
  font-family: var(--font-primary);
  font-size: var(--type-caption-size);
  font-weight: var(--type-caption-weight);
  letter-spacing: var(--type-caption-tracking);
  color: var(--text-secondary);
  user-select: none;
}
.rfr-slider-row { display: flex; align-items: center; gap: 12px; }
.rfr-slider-track {
  position: relative;
  flex: 1;
  height: 4px;
  border-radius: var(--radius-full);
  background: var(--palette-slider-track);
  cursor: pointer;
}
.rfr-slider-fill {
  position: absolute;
  left: 0; top: 0; height: 100%;
  border-radius: var(--radius-full);
  background: var(--color-blue);
  pointer-events: none;
}
.rfr-slider-input {
  position: absolute;
  inset: -8px 0;
  width: 100%;
  opacity: 0;
  cursor: pointer;
  margin: 0;
  height: calc(100% + 16px);
}
.rfr-slider-thumb-vis {
  position: absolute;
  top: 50%;
  width: 16px; height: 16px;
  border-radius: var(--radius-full);
  background: #ffffff;
  transform: translate(-50%, -50%);
  box-shadow: 0 1px 4px rgba(0,0,0,0.4);
  pointer-events: none;
  transition: box-shadow 0.15s ease;
}
.rfr-slider-track:focus-within .rfr-slider-thumb-vis,
.rfr-slider-track:hover .rfr-slider-thumb-vis {
  box-shadow: var(--glow-focus);
}
.rfr-slider-value {
  font-family: var(--font-mono);
  font-size: var(--type-mono-sm-size);
  color: var(--text-secondary);
  min-width: 36px;
  text-align: right;
}
.rfr-slider-wrap--disabled { opacity: 0.38; pointer-events: none; }
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-slider-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function Slider({
  label,
  value = 0,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  showValue = true,
  formatValue,
  className = ''
}) {
  React.useEffect(injectStyles, []);
  const pct = (value - min) / (max - min) * 100;
  const display = formatValue ? formatValue(value) : String(value);
  return /*#__PURE__*/React.createElement("div", {
    className: `rfr-slider-wrap${disabled ? ' rfr-slider-wrap--disabled' : ''} ${className}`
  }, label && /*#__PURE__*/React.createElement("span", {
    className: "rfr-slider-label"
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "rfr-slider-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "rfr-slider-track"
  }, /*#__PURE__*/React.createElement("div", {
    className: "rfr-slider-fill",
    style: {
      width: `${pct}%`
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "rfr-slider-thumb-vis",
    style: {
      left: `${pct}%`
    }
  }), /*#__PURE__*/React.createElement("input", {
    type: "range",
    className: "rfr-slider-input",
    min: min,
    max: max,
    step: step,
    value: value,
    disabled: disabled,
    onChange: e => onChange && onChange(parseFloat(e.target.value))
  })), showValue && /*#__PURE__*/React.createElement("span", {
    className: "rfr-slider-value"
  }, display)));
}
Object.assign(__ds_scope, { Slider });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Slider.jsx", error: String((e && e.message) || e) }); }

// components/forms/Stepper.jsx
try { (() => {
const STYLES = `
.rfr-stepper-wrap { display: flex; flex-direction: column; gap: 6px; }
.rfr-stepper-label {
  font-family: var(--font-primary);
  font-size: var(--type-caption-size);
  font-weight: var(--type-caption-weight);
  letter-spacing: var(--type-caption-tracking);
  color: var(--text-secondary);
  user-select: none;
}
.rfr-stepper {
  display: inline-flex;
  align-items: center;
  background: var(--bg-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-input);
  overflow: hidden;
  height: 38px;
  transition: border-color 0.15s ease;
}
.rfr-stepper:focus-within {
  border-color: var(--border-strong);
  box-shadow: var(--glow-focus);
}
.rfr-stepper-btn {
  width: 36px;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: 16px;
  font-family: var(--font-primary);
  font-weight: 400;
  transition: color 0.12s ease, background 0.12s ease;
  outline: none;
  flex-shrink: 0;
  user-select: none;
}
.rfr-stepper-btn:hover:not(:disabled) {
  color: var(--color-interactive-hover);
  background: rgba(75,138,240,0.08);
}
.rfr-stepper-btn:active:not(:disabled) { background: rgba(75,138,240,0.14); }
.rfr-stepper-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.rfr-stepper-val {
  flex: 1;
  text-align: center;
  font-family: var(--font-mono);
  font-size: var(--type-mono-md-size);
  font-weight: var(--type-mono-md-weight);
  color: var(--text-primary);
  min-width: 64px;
  user-select: none;
  border-left: 1px solid var(--border-subtle);
  border-right: 1px solid var(--border-subtle);
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-stepper-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function formatRx(val, decimals = 2) {
  const n = parseFloat(val);
  const sign = n > 0 ? '+' : n < 0 ? '−' : ' ';
  return `${sign}${Math.abs(n).toFixed(decimals)}`;
}
function Stepper({
  label,
  value = 0,
  onChange,
  step = 0.25,
  min = -20,
  max = 20,
  decimals = 2,
  disabled = false,
  className = ''
}) {
  React.useEffect(injectStyles, []);
  const decrement = () => {
    if (disabled) return;
    const next = Math.max(min, parseFloat((value - step).toFixed(decimals)));
    onChange && onChange(next);
  };
  const increment = () => {
    if (disabled) return;
    const next = Math.min(max, parseFloat((value + step).toFixed(decimals)));
    onChange && onChange(next);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: `rfr-stepper-wrap ${className}`
  }, label && /*#__PURE__*/React.createElement("span", {
    className: "rfr-stepper-label"
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "rfr-stepper"
  }, /*#__PURE__*/React.createElement("button", {
    className: "rfr-stepper-btn",
    onClick: decrement,
    disabled: disabled || value <= min,
    type: "button",
    "aria-label": "Decrease"
  }, "\u2212"), /*#__PURE__*/React.createElement("span", {
    className: "rfr-stepper-val"
  }, formatRx(value, decimals)), /*#__PURE__*/React.createElement("button", {
    className: "rfr-stepper-btn",
    onClick: increment,
    disabled: disabled || value >= max,
    type: "button",
    "aria-label": "Increase"
  }, "+")));
}
Object.assign(__ds_scope, { Stepper });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Stepper.jsx", error: String((e && e.message) || e) }); }

// components/forms/Toggle.jsx
try { (() => {
const STYLES = `
.rfr-toggle-wrap {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}
.rfr-toggle-wrap--disabled { opacity: 0.38; cursor: not-allowed; pointer-events: none; }
.rfr-toggle-label {
  font-family: var(--font-primary);
  font-size: var(--type-body-md-size);
  color: var(--text-secondary);
  order: -1;
}
.rfr-toggle-track {
  width: 44px;
  height: 24px;
  border-radius: var(--radius-full);
  background: var(--palette-toggle-track-off);
  position: relative;
  transition: background 0.2s ease, box-shadow 0.2s ease;
  flex-shrink: 0;
}
.rfr-toggle-track--on {
  background: var(--brand-gradient);
  box-shadow: var(--glow-blue);
}
.rfr-toggle-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: var(--radius-full);
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(0,0,0,0.35);
  transition: transform 0.2s cubic-bezier(0.34,1.56,0.64,1);
}
.rfr-toggle-track--on .rfr-toggle-thumb { transform: translateX(20px); }
.rfr-toggle-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}
`;
let _injected = false;
function injectStyles() {
  if (_injected || typeof document === 'undefined') return;
  _injected = true;
  const s = document.createElement('style');
  s.id = 'rfr-toggle-styles';
  s.textContent = STYLES;
  document.head.appendChild(s);
}
function Toggle({
  label,
  checked = false,
  onChange,
  disabled = false,
  id,
  className = ''
}) {
  React.useEffect(injectStyles, []);
  const toggleId = id || `rfr-toggle-${Math.random().toString(36).slice(2)}`;
  const handleClick = () => {
    if (!disabled && onChange) onChange(!checked);
  };
  return /*#__PURE__*/React.createElement("label", {
    className: `rfr-toggle-wrap${disabled ? ' rfr-toggle-wrap--disabled' : ''} ${className}`,
    htmlFor: toggleId
  }, label && /*#__PURE__*/React.createElement("span", {
    className: "rfr-toggle-label"
  }, label), /*#__PURE__*/React.createElement("div", {
    className: `rfr-toggle-track${checked ? ' rfr-toggle-track--on' : ''}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "rfr-toggle-thumb"
  })), /*#__PURE__*/React.createElement("input", {
    id: toggleId,
    type: "checkbox",
    className: "rfr-toggle-input",
    checked: checked,
    onChange: handleClick,
    disabled: disabled,
    "aria-checked": checked
  }));
}
Object.assign(__ds_scope, { Toggle });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Toggle.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Button = __ds_scope.Button;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Card = __ds_scope.Card;

__ds_ns.ProgressBar = __ds_scope.ProgressBar;

__ds_ns.StatusDot = __ds_scope.StatusDot;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Segmented = __ds_scope.Segmented;

__ds_ns.Slider = __ds_scope.Slider;

__ds_ns.Stepper = __ds_scope.Stepper;

__ds_ns.Toggle = __ds_scope.Toggle;

})();
