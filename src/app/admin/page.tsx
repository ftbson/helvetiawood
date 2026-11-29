// app/admin/page.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import "./admin.css";

interface Order {
  id: number;
  orderNumber: string;
  status: string;
  customerName: string;
  email: string;
  phone: string;
  streetAddress: string;
  plz: string;
  ort: string;
  kanton: string;
  paymentMethod: string;
  subtotal: string;
  shipping: string;
  total: string;
  currency: string;
  createdAt: string;
}

type OrderStatus = "NEW" | "CONFIRMED" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED";

const statusLabels: Record<OrderStatus, string> = {
  NEW: "Neu",
  CONFIRMED: "Bestätigt",
  PAID: "Bezahlt",
  SHIPPED: "Versandt",
  DELIVERED: "Geliefert",
  CANCELLED: "Storniert",
};

const statusColors: Record<OrderStatus, string> = {
  NEW: "status-new",
  CONFIRMED: "status-confirmed",
  PAID: "status-paid",
  SHIPPED: "status-shipped",
  DELIVERED: "status-delivered",
  CANCELLED: "status-cancelled",
};

const paymentMethodLabels: Record<string, string> = {
  VORKASSE: "Vorkasse (Banküberweisung)",
  RECHNUNG: "Kauf auf Rechnung",
};

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Fehler beim Laden der Bestellungen:", err);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // Vérification de la session on mount
  useEffect(() => {
    let mounted = true;
    async function checkSession() {
      try {
        const res = await fetch("/api/admin/check");
        if (mounted) {
          if (res.ok) {
            setIsAuthenticated(true);
            loadOrders();
          } else {
            setIsAuthenticated(false);
          }
        }
      } catch {
        if (mounted) {
          setIsAuthenticated(false);
        }
      }
    }
    checkSession();
    return () => { mounted = false; };
  }, [loadOrders]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        setIsAuthenticated(true);
        loadOrders();
      } else {
        const data = await res.json();
        setLoginError(data.error || "Anmeldung fehlgeschlagen");
      }
    } catch {
      setLoginError("Ein Fehler ist aufgetreten.");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setIsAuthenticated(false);
    setOrders([]);
    setSelectedOrder(null);
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
  };

  const handleCloseDetail = () => {
    setSelectedOrder(null);
  };

  const handleStatusChange = async (orderId: number, newStatus: OrderStatus) => {
    setUpdatingStatus(orderId);
    try {
      const res = await fetch("/api/admin/orders/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      if (res.ok) {
        // Update local state
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId ? { ...order, status: newStatus } : order
          )
        );
        if (selectedOrder?.id === orderId) {
          setSelectedOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
        }
      } else {
        const data = await res.json();
        alert(data.error || "Fehler beim Aktualisieren des Status");
      }
    } catch (err) {
      console.error("Fehler beim Status-Update:", err);
      alert("Ein Fehler ist aufgetreten.");
    } finally {
      setUpdatingStatus(null);
    }
  };

  const formatPrice = (price: string) => {
    const num = parseFloat(price);
    return `CHF ${num.toFixed(2).replace(".", ",")}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("de-CH", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isAuthenticated === null) {
    return (
      <div className="admin-loading">
        <p>Laden...</p>
      </div>
    );
  }

  // ÉCRAN DE CONNEXION
  if (!isAuthenticated) {
    return (
      <main className="admin-login-wrapper">
        <div className="admin-login-card">
          <div className="admin-login-header">
            <i className="fa-solid fa-lock admin-login-icon"></i>
            <h1 className="admin-login-title">Admin Login</h1>
            <p className="admin-login-subtitle">HelvetiaWood Administration</p>
          </div>

          {loginError && (
            <div className="admin-login-error">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="admin-login-form">
            <div className="admin-form-group">
              <label htmlFor="username">Benutzername</label>
              <input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Admin"
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="password">Passwort</label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className="admin-btn-primary">
              Anmelden
            </button>
          </form>
        </div>
      </main>
    );
  }

  // DASHBOARD ADMIN
  return (
    <main className="admin-container">
      <div className="admin-header">
        <div>
          <h1 className="admin-header-title">Bestellungen</h1>
          <p className="admin-header-desc">Übersicht aller eingegangenen Kundenbestellungen</p>
        </div>

        <button onClick={handleLogout} className="admin-btn-logout">
          <i className="fa-solid fa-right-from-bracket"></i> Abmelden
        </button>
      </div>

      {loadingOrders ? (
        <p className="admin-loading">Bestellungen werden geladen...</p>
      ) : orders.length === 0 ? (
        <div className="admin-empty-state">
          Keine Bestellungen vorhanden.
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Bestellnummer</th>
                <th>Kunde</th>
                <th>Lieferadresse</th>
                <th>Kontakt</th>
                <th>Zahlung</th>
                <th>Gesamtsumme</th>
                <th>Datum</th>
                <th>Status</th>
                <th>Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="admin-order-id">{order.orderNumber}</td>
                  <td>
                    <strong>{order.customerName}</strong>
                  </td>
                  <td>
                    {order.streetAddress}<br />
                    <span className="admin-customer-sub">{order.plz} {order.ort}, {order.kanton}</span>
                  </td>
                  <td>
                    <a
                      href={`mailto:${order.email}`}
                      className="admin-whatsapp-link"
                    >
                      <i className="fa-solid fa-envelope"></i> {order.email}
                    </a>
                    <br />
                    <span className="admin-customer-sub">{order.phone}</span>
                  </td>
                  <td>
                    <span className="admin-customer-sub">{paymentMethodLabels[order.paymentMethod] || order.paymentMethod}</span>
                  </td>
                  <td className="admin-price">
                    {formatPrice(order.total)}
                  </td>
                  <td>
                    {formatDate(order.createdAt)}
                  </td>
                  <td>
                    <span className={`admin-badge ${statusColors[order.status as OrderStatus] || "status-new"}`}>
                      {statusLabels[order.status as OrderStatus] || order.status}
                    </span>
                  </td>
                  <td>
                    <div className="admin-actions">
                      <button
                        onClick={() => handleViewOrder(order)}
                        className="admin-btn-view"
                        title="Details anzeigen"
                      >
                        <i className="fa-solid fa-eye"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="admin-modal-overlay" onClick={handleCloseDetail}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Bestelldetails: {selectedOrder.orderNumber}</h2>
              <button onClick={handleCloseDetail} className="admin-modal-close" aria-label="Schließen">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="admin-modal-content">
              <div className="admin-modal-section">
                <h3><i className="fa-solid fa-user"></i> Kundendaten</h3>
                <div className="admin-detail-grid">
                  <div><label>Name</label><span>{selectedOrder.customerName}</span></div>
                  <div><label>E-Mail</label><span><a href={`mailto:${selectedOrder.email}`}>{selectedOrder.email}</a></span></div>
                  <div><label>Telefon</label><span>{selectedOrder.phone}</span></div>
                  <div><label>Adresse</label><span>{selectedOrder.streetAddress}</span></div>
                  <div><label>PLZ / Ort</label><span>{selectedOrder.plz} {selectedOrder.ort}</span></div>
                  <div><label>Kanton</label><span>{selectedOrder.kanton}</span></div>
                  <div><label>Zahlungsart</label><span>{paymentMethodLabels[selectedOrder.paymentMethod] || selectedOrder.paymentMethod}</span></div>
                  <div><label>Bestellt am</label><span>{formatDate(selectedOrder.createdAt)}</span></div>
                </div>
              </div>

              <div className="admin-modal-section">
                <h3><i className="fa-solid fa-box"></i> Bestellte Artikel</h3>
                <p className="admin-detail-note">Artikeldetails werden über die API geladen...</p>
                {/* TODO: Fetch order items from API */}
              </div>

              <div className="admin-modal-section">
                <h3><i className="fa-solid fa-receipt"></i> Bestellübersicht</h3>
                <div className="admin-detail-grid">
                  <div><label>Zwischensumme</label><span>{formatPrice(selectedOrder.subtotal)}</span></div>
                  <div><label>Lieferung</label><span>{formatPrice(selectedOrder.shipping)}</span></div>
                  <div className="admin-detail-total"><label>Gesamtsumme</label><span>{formatPrice(selectedOrder.total)}</span></div>
                </div>
              </div>

              <div className="admin-modal-section">
                <h3><i className="fa-solid fa-flag"></i> Status ändern</h3>
                <div className="admin-status-selector">
                  <label htmlFor="status-select">Aktueller Status: {statusLabels[selectedOrder.status as OrderStatus] || selectedOrder.status}</label>
                  <select
                    id="status-select"
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)}
                    disabled={updatingStatus === selectedOrder.id}
                    className="admin-status-select"
                  >
                    <option value="NEW">Neu</option>
                    <option value="CONFIRMED">Bestätigt</option>
                    <option value="PAID">Bezahlt</option>
                    <option value="SHIPPED">Versandt</option>
                    <option value="DELIVERED">Geliefert</option>
                    <option value="CANCELLED">Storniert</option>
                  </select>
                  {updatingStatus === selectedOrder.id && <span className="admin-updating">Wird aktualisiert...</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}