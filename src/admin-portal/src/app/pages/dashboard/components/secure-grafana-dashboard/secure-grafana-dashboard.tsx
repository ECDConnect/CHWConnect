import React, { useState, useEffect } from 'react';

// SECURITY NOTE: A more secure implementation for production
// PENDING at the moment
const SecureGrafanaDashboard = ({
  apiKey,
  dashboardUid,
  orgId = 1,
  grafanaUrl = 'https://dashboard.mydomain.co.za/d/',
  width = '100%',
  height = '100%',
}) => {
  const [dashboardHtml, setDashboardHtml] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);

        // Use a backend proxy endpoint that will add the API key header
        const response = await fetch(
          '/dashboard.mydomain.co.za/api/grafana-proxy',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              dashboardUid,
              orgId,
              apiKey, // Will be handled securely by backend
            }),
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to load dashboard: ${response.statusText}`);
        }

        const data = await response.text();
        setDashboardHtml(data);
      } catch (err) {
        setError(err);
        console.error('Error fetching Grafana dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    if (apiKey && dashboardUid) {
      fetchDashboard();
    }
  }, [apiKey, dashboardUid, orgId, grafanaUrl]);

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div>Error loading dashboard: {error}</div>;

  return (
    <div className="grafana-dashboard-container">
      {dashboardHtml ? (
        <div
          style={{ width, height, overflow: 'hidden' }}
          dangerouslySetInnerHTML={{ __html: dashboardHtml }}
        />
      ) : (
        <div>No dashboard data available</div>
      )}
    </div>
  );
};

export { SecureGrafanaDashboard };
