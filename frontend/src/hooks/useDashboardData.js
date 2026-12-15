
import { useEffect, useState } from "react";
import api from "../services/api";

export function useDashboardData() {
  const [state, setState] = useState({
    loading: true,
    error: null,
    data: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    const fetchDashboard = async () => {
      try {
        setState({
          loading: true,
          error: null,
          data: null,
        });

        const response = await api.get("/dashboard", {
          signal: controller.signal,
        });

        const result = response.data?.data ?? response.data;

        if (!result?.stats) {
          throw new Error("Invalid dashboard response from server");
        }

        setState({
          loading: false,
          error: null,
          data: {
            stats: result.stats,
            interviews: result.interviews ?? [],
            performance: result.performance ?? [],
          },
        });
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("Dashboard API Error:", error);

        setState({
          loading: false,
          error:
            error.response?.data?.message ||
            error.message ||
            "Failed to load dashboard",
          data: null,
        });
      }
    };

    fetchDashboard();

    return () => controller.abort();
  }, []);

  return state;
}

export default useDashboardData;
