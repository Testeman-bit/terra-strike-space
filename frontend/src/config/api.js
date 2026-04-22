export const API_BASE_URL = "";

export const API_ENDPOINTS = {
  GET_DISPOSITIVOS: () => API_BASE_URL + "/api/dispositivos",
  GET_DISPOSITIVOS_ID_TEMPERATURA: (id) => API_BASE_URL + "/api/dispositivos/" + id + "/temperatura",
  GET_ALERTAS: () => API_BASE_URL + "/api/alertas",
  GET_INSIGHTS: () => API_BASE_URL + "/api/insights",
  GET_NOTIFICACOES: () => API_BASE_URL + "/api/notificacoes"
};
