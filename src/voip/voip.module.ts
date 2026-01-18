import { Module } from '@nestjs/common'
import { VoipService } from './voip.service'
import { VoipController } from './voip.controller'
import { SoapModule } from 'nestjs-soap'

@Module({
  imports: [
    SoapModule.register({
      clientName: 'auditDIDs',
      uri: 'https://backoffice.voipinnovations.com/Services/APIService.asmx?wsdl',
    }),
  ],
  controllers: [VoipController],
  providers: [VoipService],
  exports: [VoipService],
})
export class VoipModule {}
