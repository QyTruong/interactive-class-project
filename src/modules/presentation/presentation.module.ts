import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Presentation } from "src/entities/presentation.entity";
import { PresentationController } from "./presentation.controller";
import { PresentationService } from "./presentation.service";
import { CloudinaryModule } from "src/cloudinary/cloudinary.module";
import { PresentationItem } from "src/entities/presentationItem.entity";
import { Item } from "src/entities/item.entity";
import { Quiz } from "src/entities/quiz.entity";
import { Slide } from "src/entities/slide.entity";
import { PresentationGateway } from "./presentation.gateway";
import { SessionModule } from "../session/session.module";

@Module({
    imports: [
        TypeOrmModule.forFeature([Presentation, PresentationItem, Item, Quiz, Slide]),
        SessionModule
    ],
    controllers: [PresentationController],
    providers: [PresentationService, PresentationGateway]
    
})

export class PresentationModule {}