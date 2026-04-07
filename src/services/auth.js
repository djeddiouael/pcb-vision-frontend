let isAxiosConfigured = false;

const getStorageByPreference = () => {
  if (localStorage.getItem("token")) return localStorage;
  if (sessionStorage.getItem("token")) return sessionStorage;
  return localStorage;
};

const clearStorage = (storage) => {
  storage.removeItem("token");
  storage.removeItem("user");
};

// Récupérer le token
export const getToken = () => {
  return getStorageByPreference().getItem("token");
};

// Récupérer l'utilisateur connecté
export const getUser = () => {
  const user = getStorageByPreference().getItem("user");
  if (!user) return null;
  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
};

// Vérifier si l'utilisateur est connecté
export const isAuthenticated = () => {
  const token = getToken();
  return token !== null;
};

// Vérifier si l'utilisateur est admin
export const isAdmin = () => {
  const user = getUser();
  return user?.role === "admin";
};

export const setSession = ({ token, user, rememberMe }) => {
  const targetStorage = rememberMe ? localStorage : sessionStorage;
  const otherStorage = rememberMe ? sessionStorage : localStorage;

  clearStorage(otherStorage);
  targetStorage.setItem("token", token);
  targetStorage.setItem("user", JSON.stringify(user));
};

// Déconnexion
export const logout = (navigate) => {
  clearStorage(localStorage);
  clearStorage(sessionStorage);
  if (navigate) {
    navigate("/login");
  }
};

export const getApiErrorMessage = (error, fallbackMessage) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallbackMessage
  );
};

// Configuration Axios avec token
export const setupAxios = (axios) => {
  if (isAxiosConfigured) return;
  isAxiosConfigured = true;

  axios.interceptors.request.use(
    (config) => {
      const token = getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error?.response?.status === 401) {
        clearStorage(localStorage);
        clearStorage(sessionStorage);
      }
      return Promise.reject(error);
    }
  );
};