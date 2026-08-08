// hocuspocus.module.ts
import { Module } from '@nestjs/common';
import { HocuspocusService } from './hocuspocus.service';

@Module({
  providers: [HocuspocusService],
  exports: [HocuspocusService], // Optional: Export if other modules need to access it
})
export class HocuspocusModule {}
