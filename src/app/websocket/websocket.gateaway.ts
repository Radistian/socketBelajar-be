import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server, Socket } from 'socket.io';



@WebSocketGateway({
    namespace:"events",
    cors : {
        origin : "*"
    }
})
export class MessageGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() // Dekorator ini menginisialisasi properti 'server' sebagai instance dari server WebSocket
  server: Server; // Deklarasi properti 'server' dari tipe Socket.IO Server

  // private connectedUsers: Map<string, User> = new Map();

  handleConnection(client: any, ...args: any[]) {
    
  }

  handleDisconnect(client: any) {
    
  }
  
 
  @SubscribeMessage('Pengumuman')
  pengumuman(@MessageBody() body: any) {
    console.log('Pesan diterima dari client:', body);
    this.server.emit('notifikasi', {
      msg: 'Pesan balasan dari server!',
      data: body,
      timestamp: new Date().toISOString(),
    });
    console.log('Pesan balasan dikirim ke Pengumuman.reply');
  }
 
  @SubscribeMessage('send_message')
  sendMessage(@MessageBody() body: any) {
    console.log('Pesan diterima dari client:', body);
    this.server.emit('send_message.reply', {
      msg: 'Pesan balasan dari server!',
      data: body,
      timestamp: new Date().toISOString(),
    });

    this.server.emit('notifikasi', {
        msg: body,

    })
    console.log('Pesan balasan dikirim ke send_message.reply');
  }

  @SubscribeMessage('join_room')
  handleJoinRoom(
    @MessageBody() data: { name: string; room: string }, // Data yang diterima: nama dan room
    @ConnectedSocket() client: Socket, // Mengakses objek socket klien yang terhubung
  ) {
    client.join(data.room); // Klien bergabung ke room yang diminta
    console.log(`${data.name} bergabung ke room: ${data.room}`);
 
    // Kirim konfirmasi ke klien yang baru bergabung
    client.emit('joined_room', {
      message: `Selamat datang di room ${data.room}, ${data.name}!`,
      room : data.room,
      name: data.name,
    });
 
    // Informasikan ke semua klien di room tersebut (kecuali pengirim)
    client.to(data.room).emit('user_joined', {
      message: `${data.name} baru saja bergabung ke room ${data.room}.`,
    });
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: { room: string; sender: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.to(data.room).emit('typing', {
      sender: data.sender,
    });
  }

  @SubscribeMessage('stop_typing')
  handleStopTyping(
    @MessageBody() data: { room: string; sender: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.to(data.room).emit('stop_typing', {
      sender: data.sender,
    });
  }

  @SubscribeMessage('chat_message')
  handleChatMessage(
    @MessageBody() data: { room: string; sender: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
   // Mengirim pesan ke semua klien di room, kecuali pengirimnya sendiri
    // client.to(data.room).emit('new_message', {
    //   sender: data.sender,
    //   message: data.message,
    //   room: data.room,
    //   timestamp: new Date().toISOString(),
    // });
 
 
     // Mengirim pesan ke semua klien di room, termasuk pengirimnya sendiri
    this.server.to(data.room).emit('new_message', {
      sender: data.sender,
      message: data.message,
      room: data.room,
      timestamp: new Date().toISOString(),
    });

    
 
 
    console.log(`Pesan dari ${data.sender} di room ${data.room}: "${data.message}"`);
 
    // Opsional: Kirim konfirmasi ke pengirim bahwa pesan terkirim
    client.emit('message_sent_confirmation', {
      status: 'success',
      message: 'Pesanmu berhasil terkirim!',
    });
  }
}