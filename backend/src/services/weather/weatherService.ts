/**
 * @summary
 * Weather service for fetching and managing weather data.
 * Handles external API integration, caching, and data transformation.
 *
 * @module services/weather/weatherService
 */

import { config } from '@/config';
import {
  WeatherData,
  WeatherApiResponse,
  CachedWeatherData,
  TemperatureUnit,
  ConnectionStatus,
} from './weatherTypes';

/**
 * @summary
 * In-memory cache for weather data
 */
const weatherCache = new Map<string, CachedWeatherData>();

/**
 * @summary
 * Converts temperature between Celsius and Fahrenheit
 *
 * @function convertTemperature
 *
 * @param {number} temperature - Temperature value
 * @param {TemperatureUnit} fromUnit - Source unit
 * @param {TemperatureUnit} toUnit - Target unit
 *
 * @returns {number} Converted temperature
 */
export function convertTemperature(
  temperature: number,
  fromUnit: TemperatureUnit,
  toUnit: TemperatureUnit
): number {
  if (fromUnit === toUnit) {
    return temperature;
  }

  if (fromUnit === TemperatureUnit.Celsius && toUnit === TemperatureUnit.Fahrenheit) {
    return (temperature * 9) / 5 + 32;
  }

  if (fromUnit === TemperatureUnit.Fahrenheit && toUnit === TemperatureUnit.Celsius) {
    return ((temperature - 32) * 5) / 9;
  }

  return temperature;
}

/**
 * @summary
 * Formats location string
 *
 * @function formatLocation
 *
 * @param {string} name - City name
 * @param {string} region - Region/state
 * @param {string} country - Country
 *
 * @returns {string} Formatted location string
 */
export function formatLocation(name: string, region: string, country: string): string {
  const locationParts = [name];
  if (region) {
    locationParts.push(region);
  }
  if (country) {
    locationParts.push(country);
  }
  return locationParts.join(', ').substring(0, 50);
}

/**
 * @summary
 * Determines connection status based on cache age
 *
 * @function determineConnectionStatus
 *
 * @param {Date} lastUpdate - Last update timestamp
 * @param {boolean} isOnline - Current online status
 *
 * @returns {string} Connection status
 */
export function determineConnectionStatus(lastUpdate: Date, isOnline: boolean): string {
  if (!isOnline) {
    return ConnectionStatus.Offline;
  }

  const hoursSinceUpdate = (Date.now() - lastUpdate.getTime()) / (1000 * 60 * 60);
  if (hoursSinceUpdate > 1) {
    return ConnectionStatus.Desatualizado;
  }

  return ConnectionStatus.Online;
}

/**
 * @summary
 * Fetches weather data from external API
 *
 * @function fetchWeatherFromApi
 *
 * @param {string} location - Location to fetch weather for
 *
 * @returns {Promise<WeatherApiResponse>} Weather API response
 *
 * @throws {Error} When API request fails
 */
export async function fetchWeatherFromApi(location: string): Promise<WeatherApiResponse> {
  const url = `${config.weather.apiUrl}/current.json?key=${
    config.weather.apiKey
  }&q=${encodeURIComponent(location)}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Weather API request failed: ${response.statusText}`);
  }

  return await response.json();
}

/**
 * @summary
 * Gets weather data with caching support
 *
 * @function getWeatherData
 *
 * @param {string} location - Location to get weather for
 * @param {TemperatureUnit} [unit] - Preferred temperature unit
 *
 * @returns {Promise<WeatherData>} Weather data
 *
 * @throws {Error} When validation fails or API request fails
 */
export async function getWeatherData(
  location: string,
  unit: TemperatureUnit = TemperatureUnit.Celsius
): Promise<WeatherData> {
  /**
   * @validation Location parameter validation
   * @throw {Error} locationRequired
   */
  if (!location || location.trim().length === 0) {
    throw new Error('locationRequired');
  }

  /**
   * @validation Unit parameter validation
   * @throw {Error} invalidTemperatureUnit
   */
  if (!Object.values(TemperatureUnit).includes(unit)) {
    throw new Error('invalidTemperatureUnit');
  }

  const cacheKey = `${location}_${unit}`;
  const cached = weatherCache.get(cacheKey);

  /**
   * @rule {be-cache-ttl} Check if cached data is still valid (15 minutes TTL)
   */
  if (cached) {
    const cacheAge = (Date.now() - cached.cachedAt.getTime()) / 1000;
    if (cacheAge < config.cache.ttl) {
      const status = determineConnectionStatus(cached.data.timestamp_atualizacao, true);
      return {
        ...cached.data,
        status_conexao: status,
      };
    }
  }

  try {
    /**
     * @rule {be-api-integration} Fetch fresh data from external weather API
     */
    const apiResponse = await fetchWeatherFromApi(location);

    /**
     * @validation Temperature range validation
     * @throw {Error} temperatureOutOfRange
     */
    const tempC = apiResponse.current.temp_c;
    if (tempC < -90 || tempC > 60) {
      throw new Error('temperatureOutOfRange');
    }

    /**
     * @rule {be-temperature-conversion} Convert temperature to requested unit
     */
    const temperature =
      unit === TemperatureUnit.Celsius
        ? tempC
        : convertTemperature(tempC, TemperatureUnit.Celsius, TemperatureUnit.Fahrenheit);

    /**
     * @rule {be-temperature-formatting} Format temperature with one decimal place
     */
    const formattedTemperature = Math.round(temperature * 10) / 10;

    const weatherData: WeatherData = {
      temperatura_atual: formattedTemperature,
      unidade_temperatura: unit === TemperatureUnit.Celsius ? '°C' : '°F',
      localidade: formatLocation(
        apiResponse.location.name,
        apiResponse.location.region,
        apiResponse.location.country
      ),
      timestamp_atualizacao: new Date(apiResponse.current.last_updated),
      status_conexao: ConnectionStatus.Online,
    };

    /**
     * @rule {be-cache-storage} Store data in cache for future requests
     */
    weatherCache.set(cacheKey, {
      data: weatherData,
      cachedAt: new Date(),
    });

    return weatherData;
  } catch (error: any) {
    /**
     * @rule {be-offline-fallback} Return cached data when API fails
     */
    if (cached) {
      return {
        ...cached.data,
        status_conexao: ConnectionStatus.Offline,
      };
    }

    throw error;
  }
}

/**
 * @summary
 * Clears expired cache entries
 *
 * @function clearExpiredCache
 */
export function clearExpiredCache(): void {
  const now = Date.now();
  const maxAge = config.cache.ttl * 1000;

  for (const [key, value] of weatherCache.entries()) {
    if (now - value.cachedAt.getTime() > maxAge) {
      weatherCache.delete(key);
    }
  }
}

/**
 * @rule {be-cache-cleanup} Schedule periodic cache cleanup
 */
setInterval(clearExpiredCache, config.cache.checkPeriod * 1000);
