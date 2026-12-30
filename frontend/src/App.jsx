import { useEffect, useState } from "react";
import "./App.css";

function getStoredUsers() {
  try {
    const data = localStorage.getItem("trafficUsers");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function getStoredCurrentUser() {
  try {
    const data = localStorage.getItem("trafficCurrentUser");
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function getStoredRecords() {
  try {
    const data = localStorage.getItem("trafficRecords");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function App() {
  // Authentication state
  const [users, setUsers] = useState(getStoredUsers);
  const [currentUser, setCurrentUser] = useState(getStoredCurrentUser);
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");

  // Dashboard state
  const [road, setRoad] = useState("");
  const [vehicles, setVehicles] = useState("");
  const [history, setHistory] = useState(getStoredRecords);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString()
  );
  const [remainingTime, setRemainingTime] = useState(0);

  const activeRoad =
    history.find((item) => item.id === selectedId) ||
    history[history.length - 1] ||
    null;

  // Live clock for header
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
    }, 1000);

    return () => clearInterval(clockTimer);
  }, []);

  // Reset countdown when active road changes
  useEffect(() => {
    setRemainingTime(activeRoad ? activeRoad.time : 0);
  }, [activeRoad?.id, activeRoad?.time]);

  // Signal countdown timer
  useEffect(() => {
    if (!currentUser || !activeRoad) {
      return;
    }

    const signalTimer = setInterval(() => {
      setRemainingTime((prev) => (prev > 1 ? prev - 1 : activeRoad.time));
    }, 1000);

    return () => clearInterval(signalTimer);
  }, [currentUser, activeRoad?.id, activeRoad?.time]);

  function switchAuthMode(loginMode) {
    setIsLogin(loginMode);
    setAuthError("");
    setAuthSuccess("");
    setPassword("");
    setConfirmPassword("");
  }

  function handleAuthSubmit(e) {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    const trimmedEmail = email.trim().toLowerCase();

    if (isLogin) {
      if (trimmedEmail === "" || password === "") {
        setAuthError("Please enter both email and password.");
        return;
      }

      const matchedUser = users.find(
        (user) => user.email === trimmedEmail && user.password === password
      );

      if (!matchedUser) {
        setAuthError("Invalid email or password.");
        return;
      }

      setCurrentUser(matchedUser);
      localStorage.setItem("trafficCurrentUser", JSON.stringify(matchedUser));
      setEmail("");
      setPassword("");
      return;
    }

    const trimmedName = name.trim();

    if (
      trimmedName === "" ||
      trimmedEmail === "" ||
      password === "" ||
      confirmPassword === ""
    ) {
      setAuthError("Please fill in all fields.");
      return;
    }

    if (!trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
      setAuthError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }

    const emailExists = users.some((user) => user.email === trimmedEmail);
    if (emailExists) {
      setAuthError("An account with this email already exists.");
      return;
    }

    const newUser = {
      name: trimmedName,
      email: trimmedEmail,
      password: password,
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem("trafficUsers", JSON.stringify(updatedUsers));

    setName("");
    setPassword("");
    setConfirmPassword("");
    setEmail(trimmedEmail);
    setIsLogin(true);
    setAuthSuccess("Account created successfully. Please log in.");
  }

  function handleLogout() {
    setCurrentUser(null);
    localStorage.removeItem("trafficCurrentUser");
    setAuthError("");
    setAuthSuccess("");
    setEmail("");
    setPassword("");
  }

  function analyze(e) {
    e.preventDefault();

    const trimmedRoad = road.trim();
    const trimmedVehicles = vehicles.trim();
    const vehicleCount = Number(trimmedVehicles);

    if (trimmedRoad === "" || trimmedVehicles === "") {
      setError("Please enter both Road Name and Vehicle Count.");
      return;
    }

    if (isNaN(vehicleCount) || vehicleCount < 0) {
      setError("Vehicle Count cannot be negative.");
      return;
    }

    if (!Number.isInteger(vehicleCount) || trimmedVehicles.includes(".")) {
      setError("Vehicle Count must be a whole number without decimals.");
      return;
    }

    let status = "";
    let time = 0;

    if (vehicleCount < 20) {
      status = "Free Flow";
      time = 15;
    } else if (vehicleCount < 50) {
      status = "Moderate";
      time = 30;
    } else {
      status = "Heavy Traffic";
      time = 60;
    }

    const newRecord = {
      id: Date.now(),
      road: trimmedRoad,
      vehicles: vehicleCount,
      status: status,
      time: time,
      loggedAt: new Date().toLocaleTimeString(),
    };

    const updatedHistory = [...history, newRecord];
    setHistory(updatedHistory);
    localStorage.setItem("trafficRecords", JSON.stringify(updatedHistory));
    setSelectedId(newRecord.id);
    setRoad("");
    setVehicles("");
    setError("");
  }

  function removeRecord(id) {
    const updatedHistory = history.filter((item) => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem("trafficRecords", JSON.stringify(updatedHistory));

    if (selectedId === id) {
      setSelectedId(null);
    }
  }

  function clearAllRecords() {
    setHistory([]);
    setSelectedId(null);
    localStorage.removeItem("trafficRecords");
  }

  function getStatusClass(status) {
    if (status === "Free Flow") {
      return "status-free";
    }
    if (status === "Moderate") {
      return "status-moderate";
    }
    return "status-heavy";
  }

  // Login and Sign Up view
  if (!currentUser) {
    return (
      <div className="portal-page">
        <header className="portal-header">
          <div className="header-content">
            <h1>Smart Traffic Management</h1>
            <div className="header-right">
              <span>{currentTime}</span>
            </div>
          </div>
        </header>

        <main className="auth-wrapper">
          <div className="auth-box">
            <h2>{isLogin ? "User Login" : "User Registration"}</h2>

            <div className="auth-switch-tabs">
              <button
                type="button"
                className={isLogin ? "tab-btn active-tab" : "tab-btn"}
                onClick={() => switchAuthMode(true)}
              >
                Login
              </button>
              <button
                type="button"
                className={!isLogin ? "tab-btn active-tab" : "tab-btn"}
                onClick={() => switchAuthMode(false)}
              >
                Sign Up
              </button>
            </div>

            <form className="auth-form" onSubmit={handleAuthSubmit} noValidate>
              {!isLogin && (
                <div className="form-field">
                  <label htmlFor="full-name">Full Name</label>
                  <input
                    id="full-name"
                    type="text"
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (authError) setAuthError("");
                    }}
                  />
                </div>
              )}

              <div className="form-field">
                <label htmlFor="auth-email">Email Address</label>
                <input
                  id="auth-email"
                  type="email"
                  placeholder="Enter email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (authError) setAuthError("");
                  }}
                />
              </div>

              <div className="form-field">
                <label htmlFor="auth-password">Password</label>
                <input
                  id="auth-password"
                  type="password"
                  placeholder={isLogin ? "Enter password" : "Minimum 6 characters"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (authError) setAuthError("");
                  }}
                />
              </div>

              {!isLogin && (
                <div className="form-field">
                  <label htmlFor="confirm-password">Confirm Password</label>
                  <input
                    id="confirm-password"
                    type="password"
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (authError) setAuthError("");
                    }}
                  />
                </div>
              )}

              {authError && <p className="error-msg">{authError}</p>}
              {authSuccess && <p className="success-msg">{authSuccess}</p>}

              <button type="submit" className="submit-btn auth-submit">
                {isLogin ? "Login" : "Sign Up"}
              </button>
            </form>

            <p className="auth-toggle-line">
              {isLogin ? "New user?" : "Already have an account?"}{" "}
              <button
                type="button"
                className="inline-link"
                onClick={() => switchAuthMode(!isLogin)}
              >
                {isLogin ? "Create an account" : "Login here"}
              </button>
            </p>
          </div>
        </main>
      </div>
    );
  }

  // Calculate statistics from traffic records
  const totalRoads = history.length;
  let totalVehicles = 0;
  let heavyAlerts = 0;
  let totalSignalSeconds = 0;

  for (let i = 0; i < history.length; i++) {
    totalVehicles += history[i].vehicles;
    totalSignalSeconds += history[i].time;
    if (history[i].status === "Heavy Traffic") {
      heavyAlerts += 1;
    }
  }

  const avgSignalTime =
    totalRoads > 0 ? Math.round(totalSignalSeconds / totalRoads) : 0;

  // Filter records by search text and dropdown selection
  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.road
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());
    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="portal-page">
      <header className="portal-header">
        <div className="header-content">
          <h1>Smart Traffic Management</h1>

          <div className="header-right">
            <span>User: {currentUser.name}</span>
            <span>Time: {currentTime}</span>
            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="portal-main">
        <section className="summary-bar">
          <div className="summary-item">
            Total Records: <strong>{totalRoads}</strong>
          </div>
          <div className="summary-item">
            Total Vehicles: <strong>{totalVehicles}</strong>
          </div>
          <div className="summary-item">
            Heavy Traffic: <strong>{heavyAlerts}</strong>
          </div>
          <div className="summary-item">
            Average Time: <strong>{avgSignalTime} sec</strong>
          </div>
        </section>

        <section className="timer-bar">
          {activeRoad ? (
            <span>
              Signal Countdown ({activeRoad.road}) - Status:{" "}
              <span className={getStatusClass(activeRoad.status)}>
                {activeRoad.status}
              </span>{" "}
              | Remaining Time: <strong>{remainingTime} sec</strong> /{" "}
              {activeRoad.time} sec
            </span>
          ) : (
            <span>Signal Countdown: No active road record selected.</span>
          )}
        </section>

        <section className="entry-section">
          <h2>Add Traffic Record</h2>

          <form className="entry-form" onSubmit={analyze} noValidate>
            <div className="entry-field">
              <label htmlFor="road-name">Road Name</label>
              <input
                id="road-name"
                type="text"
                placeholder="Enter road name"
                value={road}
                onChange={(e) => {
                  setRoad(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>

            <div className="entry-field">
              <label htmlFor="vehicle-count">Vehicle Count</label>
              <input
                id="vehicle-count"
                type="number"
                min="0"
                step="1"
                placeholder="Enter vehicle count"
                value={vehicles}
                onChange={(e) => {
                  setVehicles(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>

            <div className="entry-action">
              <button type="submit" className="submit-btn">
                Analyze Traffic
              </button>
            </div>
          </form>

          {error && <p className="error-msg">{error}</p>}
        </section>

        <section className="history-section">
          <div className="history-top">
            <h2>Traffic History</h2>

            <div className="history-controls">
              <input
                type="text"
                className="search-box"
                placeholder="Search road name"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                <option value="Free Flow">Free Flow</option>
                <option value="Moderate">Moderate</option>
                <option value="Heavy Traffic">Heavy Traffic</option>
              </select>

              {history.length > 0 && (
                <button
                  type="button"
                  className="clear-btn"
                  onClick={clearAllRecords}
                >
                  Clear All Records
                </button>
              )}
            </div>
          </div>

          <div className="table-scroll">
            <table className="traffic-table">
              <thead>
                <tr>
                  <th>S.No.</th>
                  <th>Road Name</th>
                  <th>Vehicles</th>
                  <th>Status</th>
                  <th>Signal Time</th>
                  <th>Logged Time</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredHistory.length === 0 ? (
                  <tr className="empty-row">
                    <td colSpan="7" className="empty-cell">
                      {history.length === 0
                        ? "No traffic records available."
                        : "No matching records found."}
                    </td>
                  </tr>
                ) : (
                  filteredHistory.map((item, index) => {
                    const isSelected = activeRoad && activeRoad.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        className={isSelected ? "selected-row" : ""}
                        onClick={() => setSelectedId(item.id)}
                      >
                        <td>{index + 1}</td>
                        <td>{item.road}</td>
                        <td>{item.vehicles}</td>
                        <td className={getStatusClass(item.status)}>
                          {item.status}
                        </td>
                        <td>{item.time} sec</td>
                        <td>{item.loggedAt || "-"}</td>
                        <td>
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeRecord(item.id);
                            }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
