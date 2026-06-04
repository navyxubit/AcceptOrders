import { describe, it, expect, beforeEach } from "vitest";
import { useAuthStore } from "@/stores/auth";
import { useUIStore } from "@/stores/ui";

describe("AuthStore", () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
  });

  it("starts unauthenticated", () => {
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
  });

  it("setAuth updates user and tokens", () => {
    const mockUser = {
      id: "1",
      email: "test@example.com",
      account_type: "FREELANCER" as const,
      display_name: "Test User",
    } as any;

    useAuthStore.getState().setAuth(mockUser, "access123", "refresh456");

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.user).toEqual(mockUser);
    expect(state.accessToken).toBe("access123");
    expect(state.refreshToken).toBe("refresh456");
  });

  it("logout clears state", () => {
    useAuthStore.getState().setAuth({} as any, "a", "r");
    useAuthStore.getState().logout();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
  });
});

describe("UIStore", () => {
  beforeEach(() => {
    useUIStore.setState({
      sidebarOpen: true,
      theme: "light",
      mobileMenuOpen: false,
      unreadNotifications: 0,
      searchOpen: false,
    });
  });

  it("toggles sidebar", () => {
    useUIStore.getState().toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(false);
    useUIStore.getState().toggleSidebar();
    expect(useUIStore.getState().sidebarOpen).toBe(true);
  });

  it("toggles theme", () => {
    useUIStore.getState().toggleTheme();
    expect(useUIStore.getState().theme).toBe("dark");
    useUIStore.getState().toggleTheme();
    expect(useUIStore.getState().theme).toBe("light");
  });

  it("sets unread notification count", () => {
    useUIStore.getState().setUnreadNotifications(5);
    expect(useUIStore.getState().unreadNotifications).toBe(5);
  });
});
