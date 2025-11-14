/**
 * @summary
 * Weather API controller.
 * Handles HTTP requests for weather data retrieval.
 *
 * @module api/v1/external/weather/controller
 */

import { Request, Response, NextFunction } from 'express';
import { getWeatherData, TemperatureUnit } from '@/services/weather';
import { successResponse, errorResponse } from '@/utils/response';

/**
 * @api {get} /api/v1/external/weather Get Current Weather
 * @apiName GetWeather
 * @apiGroup Weather
 * @apiVersion 1.0.0
 *
 * @apiDescription Retrieves current weather data for a specified location
 *
 * @apiParam {String} location Location name (city, coordinates, etc.)
 * @apiParam {String} [unit=celsius] Temperature unit (celsius or fahrenheit)
 *
 * @apiSuccess {Boolean} success Success indicator
 * @apiSuccess {Object} data Weather data
 * @apiSuccess {Number} data.temperatura_atual Current temperature
 * @apiSuccess {String} data.unidade_temperatura Temperature unit
 * @apiSuccess {String} data.localidade Location name
 * @apiSuccess {String} data.timestamp_atualizacao Last update timestamp
 * @apiSuccess {String} data.status_conexao Connection status
 *
 * @apiError {String} locationRequired Location parameter is required
 * @apiError {String} invalidTemperatureUnit Invalid temperature unit
 * @apiError {String} temperatureOutOfRange Temperature value out of valid range
 * @apiError {String} weatherApiError External weather API error
 */
export async function getHandler(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    /**
     * @validation Extract and validate query parameters
     */
    const location = req.query.location as string;
    const unitParam = (req.query.unit as string) || 'celsius';

    if (!location) {
      res.status(400).json(errorResponse('locationRequired', 'VALIDATION_ERROR'));
      return;
    }

    /**
     * @validation Validate temperature unit parameter
     */
    const unit =
      unitParam.toLowerCase() === 'fahrenheit'
        ? TemperatureUnit.Fahrenheit
        : TemperatureUnit.Celsius;

    /**
     * @rule {be-weather-data-retrieval} Fetch weather data from service
     */
    const weatherData = await getWeatherData(location, unit);

    /**
     * @output {WeatherResponse, 1, 1}
     * @column {Number} temperatura_atual
     * - Description: Current temperature with one decimal place
     * @column {String} unidade_temperatura
     * - Description: Temperature unit symbol (°C or °F)
     * @column {String} localidade
     * - Description: Formatted location string (max 50 characters)
     * @column {String} timestamp_atualizacao
     * - Description: ISO 8601 formatted timestamp
     * @column {String} status_conexao
     * - Description: Connection status (online, offline, desatualizado)
     */
    res.json(successResponse(weatherData));
  } catch (error: any) {
    if (error.message === 'locationRequired') {
      res.status(400).json(errorResponse('Location parameter is required', 'VALIDATION_ERROR'));
    } else if (error.message === 'invalidTemperatureUnit') {
      res
        .status(400)
        .json(
          errorResponse('Invalid temperature unit. Use celsius or fahrenheit', 'VALIDATION_ERROR')
        );
    } else if (error.message === 'temperatureOutOfRange') {
      res
        .status(400)
        .json(
          errorResponse('Temperature value out of valid range (-90°C to +60°C)', 'VALIDATION_ERROR')
        );
    } else {
      next(error);
    }
  }
}
