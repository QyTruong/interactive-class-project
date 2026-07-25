import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Presentation } from "src/entities/presentation.entity";
import { PresentationController } from "./presentation.controller";
import { PresentationService } from "./presentation.service";
import { CloudinaryModule } from "src/cloudinary/cloudinary.module";

@Module({
    imports: [
        TypeOrmModule.forFeature([Presentation]),
        CloudinaryModule
    ],
    controllers: [PresentationController],
    providers: [PresentationService]
    
  })
  export class PresentationModule {}