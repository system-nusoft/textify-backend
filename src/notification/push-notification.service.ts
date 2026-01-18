import { Injectable, Logger } from '@nestjs/common'
import { OnEvent } from '@nestjs/event-emitter'
import * as firebaseAdmin from 'firebase-admin'
import { FirebaseConfig } from './config'
import { ConfigService } from '@nestjs/config'
import { SendDeviceNotificationEvent } from './events'
import { CONSTANTS } from '../app.constants'

@Injectable()
export class PushNotificationService {
  firebaseApp: any
  private readonly logger = new Logger(PushNotificationService.name)

  constructor(private readonly configService: ConfigService) {
    const environment = this.configService.get('NODE_ENV')
    let serviceAccount: firebaseAdmin.ServiceAccount
    // Initialize serviceAccount as per the deployment
    if (environment === CONSTANTS.ENVIRONMENT.PRODUCTION) {
      serviceAccount = <firebaseAdmin.ServiceAccount>(
        FirebaseConfig.project.serviceAccountProduction
      )
    } else {
      serviceAccount = <firebaseAdmin.ServiceAccount>(
        FirebaseConfig.project.serviceAccountDevelopment
      )
    }

    // Initializing firebase configurations
    firebaseAdmin.initializeApp({
      credential: firebaseAdmin.credential.cert(serviceAccount),
      //databaseURL: configService.get('FIREBASE_DB_URL'),
    })
  }

  @OnEvent('notification.send')
  async handleSendNotificationEvent(event: SendDeviceNotificationEvent) {
    try {
      this.logger.log(`Sending push notification to device: ${event.token}`)
      const response = await firebaseAdmin
        .messaging()
        .sendToDevice(event.token, event.payload)
      this.logger.log(
        `Push notification sent to device: ${
          event.token
        } Response: ${JSON.stringify(response)}`,
      )
    } catch (error) {
      this.logger.error(
        `Failed to send push notification to device: ${event.token}`,
        error,
      )
    }
  }
}
