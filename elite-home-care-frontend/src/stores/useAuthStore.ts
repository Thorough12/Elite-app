/* eslint-disable @typescript-eslint/no-unused-vars */
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { ENDPOINTS, getApiUrl } from '../config/api';

// Define the user type
interface User {
  id?: string;
  profile_picture_url?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  role?: string;
  dob?: string;
  phoneNumber?: string;
  gender?: string;
  agency_name?: string | null;
  address?: {
    street?: string;
    country?: string;
    state?: string;
    city?: string;
    postalCode?: string;
    lat?: number;
    lon?: number;
  };
}

// Define the authentication state
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  rememberMe: boolean; // Add remember me flag

  // Auth actions
  login: (user: User, _: string, rememberMe: boolean) => void; // Keep parameter for backward compatibility but don't use it
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  refreshUser: () => Promise<void>; // Add function to refresh user data
}

// Refine custom storage to ensure compatibility with Zustand's persist middleware
const customStorage = {
  getItem: (name: string) => {
    // Try to get data from both storage locations
    const sessionData = sessionStorage.getItem(name);
    const localData = localStorage.getItem(name);

    // If local data exists, check if rememberMe is true
    if (localData) {
      try {
        const parsedData = JSON.parse(localData);
        if (parsedData?.state?.rememberMe === true) {
          console.log(
            'Found auth data in localStorage with rememberMe enabled'
          );
          return localData;
        }
      } catch (e) {
        console.error('Error parsing localStorage data:', e);
      }
    }

    // If we have sessionStorage data or rememberMe is not enabled, use session data
    if (sessionData) {
      console.log('Found auth data in sessionStorage');
      return sessionData;
    }

    // Fall back to localStorage if sessionStorage is empty
    if (localData) {
      console.log('Found auth data in localStorage (fallback)');
      return localData;
    }

    return null;
  },
  setItem: (name: string, value: string) => {
    try {
      // Store the value in both storages based on rememberMe flag
      const parsedState = JSON.parse(value);

      if (parsedState.state && parsedState.state.rememberMe) {
        localStorage.setItem(name, value);
        console.log('Stored auth data in localStorage (remember me)');
      } else {
        sessionStorage.setItem(name, value);
        localStorage.removeItem(name);
        console.log('Stored auth data in sessionStorage (session only)');
      }
    } catch (e) {
      console.error('Error storing auth data:', e);
      // Fallback to storing in session if parsing fails
      sessionStorage.setItem(name, value);
    }
  },
  removeItem: (name: string) => {
    localStorage.removeItem(name);
    sessionStorage.removeItem(name);
    console.log('Removed auth data from storage');
  },
};

// Helper to check if we have valid user data in storage
const hasValidStoredUser = (): boolean => {
  try {
    // Check localStorage first for remember me data
    const localData = localStorage.getItem('elite-home-auth-storage');
    if (localData) {
      const parsed = JSON.parse(localData);
      if (parsed?.state?.rememberMe === true && parsed?.state?.user?.email) {
        console.log('Found valid user in localStorage with rememberMe enabled');
        return true;
      }
    }

    // Then check sessionStorage
    const sessionData = sessionStorage.getItem('elite-home-auth-storage');
    if (sessionData) {
      const parsed = JSON.parse(sessionData);
      if (parsed?.state?.user?.email) {
        console.log('Found valid user in sessionStorage');
        return true;
      }
    }

    // As a fallback, check localStorage again without rememberMe flag
    if (localData) {
      const parsed = JSON.parse(localData);
      if (parsed?.state?.user?.email) {
        console.log('Found valid user in localStorage (fallback check)');
        return true;
      }
    }
  } catch (e) {
    console.error('Error checking stored user:', e);
  }
  return false;
};

// Update Zustand's persist middleware configuration
const useAuthStore = create<AuthState>()(
  persist(
    (set, _get) => ({
      user: null,
      isAuthenticated: false,
      rememberMe: false, // Default to not remembered

      login: (user: User, _: string, rememberMe: boolean = false) => {
        console.log('Login called with rememberMe:', rememberMe);
        set({
          user,
          isAuthenticated: true,
          rememberMe, // Store the rememberMe preference
        });
      },

      logout: () => {
        // Clear additional storage items
        localStorage.removeItem('elite-home-user');
        sessionStorage.removeItem('elite-home-user');

        // Update state
        set({
          user: null,
          isAuthenticated: false,
          rememberMe: false,
        });
      },

      updateUser: (userData: Partial<User>) =>
        set(state => ({
          user: state.user ? { ...state.user, ...userData } : null,
        })),

      refreshUser: async () => {
        try {
          // Make API call to refresh user data using Axios
          const { get } = await import('../utils/apiUtils');
          const response = await get(getApiUrl(ENDPOINTS.USER.PROFILE));

          if (response.isSuccess && response.data) {
            const nameParts = response.data.data.full_name.split(' ');
            const firstName = nameParts[0] || '';
            const lastName =
              nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

            const userData = {
              id: response.data.data.id,
              email: response.data.data.email,
              firstName: firstName,
              lastName: lastName,
              agency_name: response.data.data.agency_name || null,
              gender: response.data.data.gender || '',
              address: {
                city: response.data.data.city,
                state: response.data.data.state,
                country: response.data.data.country,
                street: response.data.data.street_address,
                postalCode: response.data.data.zipcode,
              },
              profile_picture_url: response.data.data.profile_picture_url || '',
              phoneNumber: response.data.data.phone,
              role: response.data.data.role.toString(),
            };

            console.log('User data refreshed:', userData);

            set({ user: userData, isAuthenticated: true });
            console.log('User data refreshed successfully');
          } else {
            console.log('Failed to refresh user data, error:', response.error);
            // If we failed to refresh but have stored user data, maintain authentication
            if (hasValidStoredUser()) {
              console.log('Using stored user data instead');
            }
          }
        } catch (error) {
          console.error('Failed to refresh user data:', error);
          // If we failed to refresh but have stored user data, maintain authentication
          if (hasValidStoredUser()) {
            console.log('Using stored user data instead of API refresh');
          }
        }
      },
    }),
    {
      name: 'elite-home-auth-storage',
      storage: createJSONStorage(() => customStorage),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error('Error rehydrating auth state:', error);
          return;
        }

        // When storage is rehydrated (e.g., on page refresh)
        if (state?.user && state.user.email) {
          console.log(
            'Auth state rehydrated with user data:',
            state.user.email
          );
          // Explicitly ensure isAuthenticated is set to true if user data exists
          state.isAuthenticated = true;

          // Optional: Try to refresh user data in the background
          setTimeout(() => {
            const currentStore = useAuthStore.getState();
            currentStore
              .refreshUser()
              .catch(err =>
                console.error('Background user refresh failed:', err)
              );
          }, 100);
        } else {
          console.log('Auth state rehydrated but no user data found');

          // Check if we have user data in storage directly as a last resort
          const hasUser = hasValidStoredUser();

          if (hasUser) {
            console.log(
              'Found user data in storage but not in rehydrated state'
            );
            // Force a refresh to get the data from storage
            setTimeout(() => {
              window.location.reload();
            }, 100);
          }
        }
      },
      partialize: state => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        rememberMe: state.rememberMe,
      }),
    }
  )
);

export default useAuthStore;
