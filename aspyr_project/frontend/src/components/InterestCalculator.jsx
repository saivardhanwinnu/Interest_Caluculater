/**
 * The Interest Calculator Component
 * 
 * This is the heart of our app! It handles everything:
 * - Getting input from the user
 * - Making sure the numbers make sense
 * - Talking to our backend API
 * - Showing the results (or any errors)
 */

import React, { useState } from 'react';
import { calculateInterest } from '../services/api';
import './InterestCalculator.css';

const InterestCalculator = () => {
  // Form state
  const [principal, setPrincipal] = useState('');
  const [rate, setRate] = useState('');
  const [time, setTime] = useState('');

  // Results state
  const [results, setResults] = useState(null);

  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /**
   * Makes sure all the numbers the user entered are valid.
   * Returns any errors we find, or null if everything's good.
   */
  const validateInputs = () => {
    const errors = {};

    if (!principal || parseFloat(principal) <= 0) {
      errors.principal = 'Principal must be greater than 0';
    }

    if (!rate || parseFloat(rate) <= 0) {
      errors.rate = 'Rate must be greater than 0';
    }

    if (parseFloat(rate) > 100) {
      errors.rate = 'Rate cannot exceed 100%';
    }

    if (!time || parseFloat(time) <= 0) {
      errors.time = 'Time must be greater than 0';
    }

    return Object.keys(errors).length > 0 ? errors : null;
  };

  /**
   * When the user clicks the Calculate button, this is what happens.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous results and errors
    setError('');
    setResults(null);

    // Validate inputs
    const validationErrors = validateInputs();
    if (validationErrors) {
      setError(Object.values(validationErrors).join('. '));
      return;
    }

    // Prepare data
    const data = {
      principal: parseFloat(principal),
      rate: parseFloat(rate),
      time: parseFloat(time),
    };

    // Make API call
    setLoading(true);
    try {
      const result = await calculateInterest(data);
      setResults(result);
      setError('');
    } catch (err) {
      setError(err.message || 'Calculation failed. Please try again.');
      setResults(null);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Clears everything and starts fresh.
   */
  const handleReset = () => {
    setPrincipal('');
    setRate('');
    setTime('');
    setResults(null);
    setError('');
  };

  /**
   * Makes numbers look pretty with currency formatting.
   */
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};


  return (
    <div className="calculator-container">
      <div className="calculator-card">
        <header className="calculator-header">
          <h1>💰 Interest Calculator</h1>
          <p>Calculate Simple and Compound Interest</p>
        </header>

        <form onSubmit={handleSubmit} className="calculator-form">
          <div className="form-group">
            <label htmlFor="principal">
              Principal Amount (₹)
              <span className="required">*</span>
            </label>
            <input
              type="number"
              id="principal"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              placeholder="Enter principal amount"
              step="0.01"
              min="0"
              required
              disabled={loading}
            />
            <small className="input-hint">The initial amount of money</small>
          </div>

          <div className="form-group">
            <label htmlFor="rate">
              Interest Rate (%)
              <span className="required">*</span>
            </label>
            <input
              type="number"
              id="rate"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              placeholder="Enter interest rate"
              step="0.01"
              min="0"
              max="100"
              required
              disabled={loading}
            />
            <small className="input-hint">Annual interest rate percentage</small>
          </div>

          <div className="form-group">
            <label htmlFor="time">
              Time Period (Years)
              <span className="required">*</span>
            </label>
            <input
              type="number"
              id="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="Enter time period"
              step="0.01"
              min="0"
              required
              disabled={loading}
            />
            <small className="input-hint">Duration in years</small>
          </div>

          {error && (
            <div className="error-message">
              <span className="error-icon">⚠️</span>
              {error}
            </div>
          )}

          <div className="button-group">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Calculating...
                </>
              ) : (
                <>
                  <span>🧮</span>
                  Calculate Interest
                </>
              )}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
              disabled={loading}
            >
              Reset
            </button>
          </div>
        </form>

        {results && (
          <div className="results-section">
            <h2 className="results-title">📊 Calculation Results</h2>
            
            <div className="results-grid">
              <div className="result-card simple-interest">
                <div className="result-icon">📈</div>
                <h3>Simple Interest</h3>
                <div className="result-value">
                  {formatCurrency(results.simpleInterest)}
                </div>
                <div className="result-formula">
                  SI = (P × R × T) / 100
                </div>
              </div>

              <div className="result-card compound-interest">
                <div className="result-icon">📊</div>
                <h3>Compound Interest</h3>
                <div className="result-value">
                  {formatCurrency(results.compoundInterest)}
                </div>
                <div className="result-formula">
                  CI = P × ((1 + R/100)^T - 1)
                </div>
              </div>
            </div>

            <div className="summary-card">
              <h3>Summary</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-label">Principal:</span>
                  <span className="summary-value">
                    {formatCurrency(results.principal)}
                  </span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Rate:</span>
                  <span className="summary-value">{results.rate}%</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Time:</span>
                  <span className="summary-value">{results.time} years</span>
                </div>
                <div className="summary-item highlight">
                  <span className="summary-label">Total (Principal + CI):</span>
                  <span className="summary-value">
                    {formatCurrency(results.principal + results.compoundInterest)}
                  </span>
                </div>
              </div>
            </div>

            <div className="comparison-note">
              <strong>Note:</strong> Compound Interest is{' '}
              {formatCurrency(results.compoundInterest - results.simpleInterest)}{' '}
              more than Simple Interest for this calculation.
            </div>
          </div>
        )}
      </div>

      <footer className="calculator-footer">
        <p>Powered by Google Sheets | Built with React & FastAPI</p>
      </footer>
    </div>
  );
};

export default InterestCalculator;
