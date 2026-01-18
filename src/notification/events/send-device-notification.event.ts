export class SendDeviceNotificationEvent {
  token: string
  payload: { type; data }

  constructor(token: string, payload: any) {
    this.token = token
    this.payload = payload
  }
}
