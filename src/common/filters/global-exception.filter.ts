import {
  Catch,
  ExceptionFilter,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common'
import { Request, Response } from 'express'
import { LogUtil } from '../utils'
import { ApiLog } from '../dtos'

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const request = ctx.getRequest<Request>()
    const response = ctx.getResponse<Response>()

    let status = this._getStatus(exception)
    let message = 'Internal Server Error'
    let error = 'Internal Server Error'

    this._logErrorResponse(request, status, exception)

    // Customize the error response as needed
    if (exception instanceof HttpException) {
      message = (exception as any)?.response
        ? (exception as any)?.response.message
        : exception.message
      error = exception?.name
    }

    response.status(status).json({
      errors: {
        statusCode: status,
        message,
        error,
      },
    })
  }

  private _logErrorResponse(
    request: Request,
    statusCode: number,
    errorResponse: any,
  ) {
    const requestData: ApiLog = LogUtil.getApiLogFromRequest(request)
    const loggerContext = `${GlobalExceptionFilter.name} - ${requestData.ip} - ${requestData.requestId}`

    this.logger.log(errorResponse)
    const responseData = {
      ...requestData,
      statusCode,
      body: JSON.stringify(errorResponse),
    }

    const log = LogUtil.getResponseLog(responseData)
    this.logger.log(log, loggerContext)
  }

  private _getStatus(exception: any): number {
    return exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR
  }
}
