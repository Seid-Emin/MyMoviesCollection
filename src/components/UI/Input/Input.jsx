import React, { useState } from 'react';

import './Input.css';


// Accessible form field: visible label, inline error, optional hint,
// and a show/hide toggle for password fields.
const Input = ({
                   id,
                   name,
                   label,
                   type = 'text',
                   value,
                   error,
                   hint,
                   autoComplete,
                   required = true,
                   inputRef,
                   onChange,
                   onBlur,
               }) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const errorId = `${id}-error`;
    const hintId = `${id}-hint`;
    const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') || undefined;

    return (
        <div className="auth-field">
            <label htmlFor={id}>
                {label}
                {required ? <span className="auth-required" aria-hidden="true"> *</span> : null}
            </label>
            <div className="auth-input-wrap">
                <input
                    id={id}
                    name={name}
                    ref={inputRef}
                    type={isPassword && showPassword ? 'text' : type}
                    value={value}
                    autoComplete={autoComplete}
                    required={required}
                    aria-required={required}
                    aria-invalid={Boolean(error)}
                    aria-describedby={describedBy}
                    className={error ? 'Invalid' : 'Valid'}
                    spellCheck={false}
                    onChange={onChange}
                    onBlur={onBlur}
                />
                {isPassword ? (
                    <button
                        type="button"
                        className="auth-toggle-password"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword(shown => !shown)}>
                        <i className="material-icons" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</i>
                    </button>
                ) : null}
            </div>
            {error ? (
                <p id={errorId} className="auth-field-error">
                    <i className="material-icons" aria-hidden="true">error_outline</i>
                    {error}
                </p>
            ) : null}
            {hint ? <div id={hintId}>{hint}</div> : null}
        </div>
    );
};

export default Input;
