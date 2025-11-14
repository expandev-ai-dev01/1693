/**
 * @summary
 * External API routes configuration for V1.
 * Handles public endpoints that do not require authentication.
 *
 * @module routes/v1/externalRoutes
 */

import { Router } from 'express';
import * as weatherController from '@/api/v1/external/weather/controller';

const router = Router();

/**
 * @route GET /api/v1/external/weather
 * @description Get current weather data for a location
 */
router.get('/weather', weatherController.getHandler);

export default router;
