/**
 * @summary
 * Type definitions for weather service.
 * Defines interfaces and types for weather data structures.
 *
 * @module services/weather/weatherTypes
 */

/**
 * @interface WeatherData
 * @description Current weather data structure
 *
 * @property {number} temperatura_atual - Current temperature value
 * @property {string} unidade_temperatura - Temperature unit (°C or °F)
 * @property {string} localidade - Location name (city, state/country)
 * @property {Date} timestamp_atualizacao - Last update timestamp
 * @property {string} status_conexao - Connection status (online, offline, desatualizado)
 */
export interface WeatherData {
  temperatura_atual: number;
  unidade_temperatura: string;
  localidade: string;
  timestamp_atualizacao: Date;
  status_conexao: string;
}

/**
 * @interface WeatherApiResponse
 * @description External weather API response structure
 *
 * @property {object} location - Location information
 * @property {object} current - Current weather conditions
 */
export interface WeatherApiResponse {
  location: {
    name: string;
    region: string;
    country: string;
  };
  current: {
    temp_c: number;
    temp_f: number;
    last_updated: string;
  };
}

/**
 * @interface CachedWeatherData
 * @description Cached weather data structure
 *
 * @property {WeatherData} data - Weather data
 * @property {Date} cachedAt - Cache timestamp
 */
export interface CachedWeatherData {
  data: WeatherData;
  cachedAt: Date;
}

/**
 * @enum TemperatureUnit
 * @description Temperature unit options
 */
export enum TemperatureUnit {
  Celsius = 'celsius',
  Fahrenheit = 'fahrenheit',
}

/**
 * @enum ConnectionStatus
 * @description Connection status values
 */
export enum ConnectionStatus {
  Online = 'online',
  Offline = 'offline',
  Desatualizado = 'desatualizado',
}
