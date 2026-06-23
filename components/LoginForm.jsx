// =========================================================
// 📁 components/LoginForm.jsx — Simple React Login Form Component
// =========================================================
// This component lets a user type in their email and password.
// When they click "Login", it validates the inputs and, if
// they are correct, triggers a callback function to log them in.
// =========================================================

import React, { useState } from 'react';

/**
 * LoginForm Component
 * @param {object} props
 * @param {function} props.onSubmit — Callback function when form is successfully submitted
 */
export default function LoginForm({ onSubmit }) {
  // 📦 State: Variables to store what the user typed in the inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // 📦 State: To show an error message if they forget a field
  const [error, setError] = useState('');

  // ⚡ Handler: Runs when the user submits the form (clicks the button)
  const handleSubmit = (event) => {
    event.preventDefault(); // Prevents the browser from refreshing the page

    // Simple validation rules
    if (!email || !password) {
      setError('Please fill in all fields!');
      return;
    }

    // Clear any previous error if the form is valid
    setError('');

    // Trigger the callback function provided by the parent component
    if (onSubmit) {
      onSubmit({ email, password });
    }
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>School Login</h2>

      {/* ⚠️ Error Banner (only displays if there is an error) */}
      {error && (
        <div data-testid="error-message" style={styles.error}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Email Input Field */}
        <div style={styles.field}>
          <label htmlFor="email" style={styles.label}>Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="enter your school email"
            value={email}
            onChange={(e) => setEmail(e.target.value)} // Update state as they type
            style={styles.input}
          />
        </div>

        {/* Password Input Field */}
        <div style={styles.field}>
          <label htmlFor="password" style={styles.label}>Password</label>
          <input
            id="password"
            type="password"
            placeholder="enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)} // Update state as they type
            style={styles.input}
          />
        </div>

        {/* Submit Button */}
        <button type="submit" style={styles.button}>
          Login
        </button>
      </form>
    </div>
  );
}

// 🎨 Component Styling (Vanilla Inline Styles)
const styles = {
  container: {
    fontFamily: 'sans-serif',
    maxWidth: '400px',
    margin: '20px auto',
    padding: '20px',
    border: '1px solid #ccc',
    borderRadius: '8px',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    backgroundColor: '#ffffff',
  },
  title: {
    textAlign: 'center',
    color: '#333333',
    marginBottom: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '15px',
  },
  label: {
    marginBottom: '5px',
    fontWeight: 'bold',
    color: '#555555',
  },
  input: {
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '14px',
  },
  button: {
    padding: '12px',
    backgroundColor: '#4CAF50',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    marginTop: '10px',
  },
  error: {
    color: 'red',
    backgroundColor: '#ffe6e6',
    border: '1px solid red',
    borderRadius: '4px',
    padding: '10px',
    marginBottom: '15px',
    textAlign: 'center',
    fontWeight: 'bold',
  },
};
