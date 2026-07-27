import { Injectable } from "@nestjs/common";
import { ItemStrategy } from "./item.strategy";
import { CreateSlideDto } from "../dto/create-slide.dto";
import { Item } from "src/entities/item.entity";
import { EntityManager } from "typeorm";
import { Slide } from "src/entities/slide.entity";


@Injectable()
export class SlideStrategy implements ItemStrategy<CreateSlideDto, Slide> {

    async create(manager: EntityManager, item: Item, dto: CreateSlideDto): Promise<Slide> {
        const slide = manager.create(Slide, {
            id: item.id,
            ...dto
        });

        return manager.save(slide);
    }
}