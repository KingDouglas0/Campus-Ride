// ============================================================================
// CAMPUS RIDE — SHARED API HOOKS
// Standardized API request handling with auth, retries, and error handling
// ============================================================================

"use client";

import { useCallback, useRef } from "react";
import { createClient } from "../supabase/client";
import type { LogContext } from "@campus-ride/utils/logging";

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  requireAuth?: boolean;
  retries?: number;
  timeout?: number;
}

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

export function useApi() {
  const abortControllerRef = useRef<AbortController | null>(null);

  const request = useCallback(
    async <T>(endpoint: string, options: ApiOptions = {}): Promise<ApiResponse<T>> => {
      const {
        method = "GET",
        body,
        headers = {},
        requireAuth = true,
        retries = 2,
        timeout = 30000,
      } = options;

      // Cancel any in-flight request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      const timeoutId = setTimeout(() => abortControllerRef.current?.abort(), timeout);

      try {
        const requestHeaders: Record<string, string> = {
          "Content-Type": "application/json",
          ...headers,
        };

        if (requireAuth) {
          const supabase = createClient();
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) {
            requestHeaders.Authorization = `Bearer ${session.access_token}`;
          }
        }

        let attempt = 0;
        let lastError: Error | null = null;

        while (attempt <= retries) {
          try {
            const response = await fetch(endpoint, {
              method,
              headers: requestHeaders,
              body: body ? JSON.stringify(body) : undefined,
              signal: abortControllerRef.current.signal,
            });

            clearTimeout(timeoutId);

            const contentType = response.headers.get("content-type");
            const data = contentType?.includes("application/json")
              ? await response.json()
              : await response.text();

            if (!response.ok) {
              return {
                data: null,
                error: typeof data === "object" ? data.error ?? `HTTP ${response.status}` : `HTTP ${response.status}`,
                status: response.status,
              };
            }

            return { data: data as T, error: null, status: response.status };
          } catch (err) {
            lastError = err as Error;
            if (err instanceof Error && err.name === "AbortError") {
              throw err;
            }
            attempt++;
            if (attempt <= retries) {
              await new Promise((r) => setTimeout(r, 500 * attempt)); // Exponential backoff
            }
          }
        }

        throw lastError ?? new Error("Request failed after retries");
      } catch (err) {
        clearTimeout(timeoutId);
        if (err instanceof Error && err.name === "AbortError") {
          return { data: null, error: "Request timeout", status: 408 };
        }
        return { data: null, error: (err as Error).message, status: 500 };
      }
    },
    []
  );

  const get = useCallback(<T>(endpoint: string, options?: Omit<ApiOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "GET" }),
    [request]
  );

  const post = useCallback(<T>(string, body?: unknown, options?: Omit<ApiOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "POST", body }),
    [request]
  );

  const put = useCallback(<T>(endpoint: string, body?: unknown, options?: Omit<ApiOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "PUT", body }),
    [request]
  );

  const patch = useCallback(<T>(endpoint: string, body?: unknown, options?: Omit<ApiOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "PATCH", body }),
    [request]
  );

  const del = useCallback(<T>(endpoint: string, options?: Omit<ApiOptions, "method" | "body">) =>
    request<T>(endpoint, { ...options, method: "DELETE" }),
    [request]
  );

  return { request, get, post, put, patch, delete: del };
}

// Specialized hook for authenticated API calls
export function useAuthenticatedApi() {
  const api = useApi();

  const authedRequest = useCallback(
    <T>(endpoint: string, options: Omit<ApiOptions, "requireAuth"> = {}) =>
      api.request<T>(endpoint, { ...options, requireAuth: true }),
    [api]
  );

  return { ...api, request: authedRequest };
}