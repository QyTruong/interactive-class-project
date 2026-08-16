import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { Server } from '@hocuspocus/server';


@Injectable()
export class HocuspocusService implements OnModuleInit, OnModuleDestroy{
    private server: Server;

    onModuleInit() {
      this.server = new Server({
        port: 1234
      });
  
      this.server.listen();
    }

    onModuleDestroy() {
        if (this.server) {
          this.server.destroy();
        }
    }
}