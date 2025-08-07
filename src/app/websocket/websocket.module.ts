import { Module, Global } from '@nestjs/common'; // Import Global
import { MessageGateway } from './websocket.gateaway';
 
@Global() // Ini opsional, tapi berguna agar gateway bisa diakses dari mana saja tanpa perlu import ulang
@Module({
  providers: [MessageGateway], // Daftarkan MessageGateway sebagai provider
  exports: [MessageGateway],   // Ekspor MessageGateway agar bisa digunakan di module lain
})
export class WebsocketModule {}