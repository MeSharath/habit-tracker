import { NextResponse } from 'next/server'
import { ApiSuccessResponse, ApiErrorResponse, ErrorCodes, ErrorMessages, ErrorCode } from './types'

/**
 * Create a success response
 */
export function successResponse<T>(data: T, status: number = 200): NextResponse<ApiSuccessResponse<T>> {
  return NextResponse.json({ success: true, data }, { status })
}

/**
 * Create an error response
 */
export function errorResponse(
  message: string,
  status: number = 500,
  code?: ErrorCode
): NextResponse<ApiErrorResponse> {
  return NextResponse.json(
    {
      success: false,
      error: message,
      code,
    },
    { status }
  )
}

/**
 * Standard error responses
 */
export const ApiErrors = {
  unauthorized: () =>
    errorResponse(ErrorMessages[ErrorCodes.UNAUTHORIZED], 401, ErrorCodes.UNAUTHORIZED),

  forbidden: () =>
    errorResponse(ErrorMessages[ErrorCodes.FORBIDDEN], 403, ErrorCodes.FORBIDDEN),

  notFound: (resource: string = 'Resource') =>
    errorResponse(`${resource} not found`, 404, ErrorCodes.NOT_FOUND),

  validation: (message: string) =>
    errorResponse(message, 400, ErrorCodes.VALIDATION_ERROR),

  internal: (message?: string) =>
    errorResponse(
      message || ErrorMessages[ErrorCodes.INTERNAL_ERROR],
      500,
      ErrorCodes.INTERNAL_ERROR
    ),

  rateLimited: () =>
    errorResponse(ErrorMessages[ErrorCodes.RATE_LIMITED], 429, ErrorCodes.RATE_LIMITED),
}

/**
 * Wrap async API route handler with error catching
 */
export function withErrorHandler<T>(
  handler: () => Promise<NextResponse<T>>
): Promise<NextResponse<T | ApiErrorResponse>> {
  return handler().catch((error) => {
    console.error('API Error:', error)
    return ApiErrors.internal(
      process.env.NODE_ENV === 'development' ? error.message : undefined
    )
  })
}
