import React, { useState, useMemo } from 'react';
import Dashboard from './components/Dashboard';
import { employeeData } from './data/assessmentData';
import { Users, Activity, Building2, Star, DollarSign, Moon, Sun } from 'lucide-react';
import './App.css';

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const metrics = useMemo(() => {
    const total = employeeData.length;
    const active = employeeData.filter(emp => emp.isActive).length;
    const avgPerformance = (employeeData.reduce((acc, emp) => acc + emp.performanceRating, 0) / total).toFixed(2);
    const avgSalary = Math.round(employeeData.reduce((acc, emp) => acc + emp.salary, 0) / total);
    const departments = [...new Set(employeeData.map(emp => emp.department))].length;

    return { total, active, avgPerformance, avgSalary, departments };
  }, []);

  const metricsConfig = [
    { label: 'TOTAL EMPLOYEES', value: metrics.total, icon: Users, color: 'blue' },
    { label: 'ACTIVE', value: metrics.active, icon: Activity, color: 'green', percentage: Math.round(metrics.active/metrics.total*100) },
    { label: 'DEPARTMENTS', value: metrics.departments, icon: Building2, color: 'purple' },
    { label: 'AVG PERFORMANCE', value: metrics.avgPerformance, icon: Star, color: 'yellow', suffix: '/5.0' },
    { label: 'AVG SALARY', value: `$${metrics.avgSalary.toLocaleString()}`, icon: DollarSign, color: 'orange' }
  ];

  return (
    <div className={`app-wrapper ${isDarkMode ? 'dark-mode' : ''}`}>
      <nav className="navbar">
        <div className="nav-brand">
          <div className="logo-container">
            <Building2 size={28} className="logo-icon" />
            <div className="logo">FactWise<span>HR</span></div>
          </div>
        </div>
        
        <div className="nav-actions">
          <div className="stats-badge">
            <Users size={16} />
            <span>{metrics.total} Employees</span>
            <span className="badge-dot"></span>
          </div>
          
          <button 
            className="theme-toggle" 
            onClick={() => setIsDarkMode(!isDarkMode)}
            aria-label="Toggle theme"
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            <span>{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </nav>

      <main className="content">
        <div className="dashboard-header">
          <div className="header-left">
            <h1>Workforce Analytics</h1>
            <p className="subtitle">Real-time employee data management with AG Grid Enterprise</p>
          </div>
          
          <div className="header-metrics">
            {metricsConfig.map((metric, index) => (
              <div key={index} className={`metric-card metric-${metric.color}`}>
                <div className="metric-header">
                  <metric.icon size={16} className="metric-icon" />
                  <span className="metric-label">{metric.label}</span>
                </div>
                <div className="metric-value-container">
                  <span className="metric-value">{metric.value}</span>
                  {metric.suffix && <span className="metric-suffix">{metric.suffix}</span>}
                </div>
                {metric.percentage && (
                  <div className="metric-progress">
                    <div className="progress-bar" style={{ width: `${metric.percentage}%` }}></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <section className="grid-section">
          <Dashboard theme={isDarkMode ? 'ag-theme-quartz-dark' : 'ag-theme-quartz'} />
        </section>
      </main>

      <footer className="footer">
        <div className="footer-content">
          <span>© 2026 FactWise Intelligence</span>
          <span className="footer-divider">|</span>
          <span>Assessment Submission</span>
          <span className="footer-divider">|</span>
          <span>Employee Data • {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </footer>
    </div>
  );
}

export default App;