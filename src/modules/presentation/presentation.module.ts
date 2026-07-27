import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Presentation } from "src/entities/presentation.entity";
import { PresentationController } from "./presentation.controller";
import { PresentationService } from "./presentation.service";
import { CloudinaryModule } from "src/cloudinary/cloudinary.module";
import { PresentationItem } from "src/entities/presentationItem.entity";
import { Item } from "src/entities/item.entity";

@Module({
    imports: [
        TypeOrmModule.forFeature([Presentation, PresentationItem, Item]),
        CloudinaryModule
    ],
    controllers: [PresentationController],
    providers: [PresentationService]
    
  })
  export class PresentationModule {}