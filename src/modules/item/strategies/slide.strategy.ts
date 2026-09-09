import { Injectable, NotFoundException } from "@nestjs/common";
import { ItemStrategy } from "./item.strategy";
import { CreateSlideDto } from "../dto/create-slide.dto";
import { Item } from "src/entities/item.entity";
import { EntityManager } from "typeorm";
import { Slide } from "src/entities/slide.entity";
import { UpdateSlideDto } from "../dto/update-slide.dto";


@Injectable()
export class SlideStrategy implements ItemStrategy<CreateSlideDto, UpdateSlideDto, Slide> {

    async create(manager: EntityManager, item: Item, dto: CreateSlideDto): Promise<Slide> {
        const { presentationId, ...slideDto } = dto
        
        const slide = manager.create(Slide, {
            id: item.id,
            ...slideDto
        });

        return manager.save(slide);
    }

    async update(manager: EntityManager, itemId: number, dto: CreateSlideDto): Promise<Slide> {
        const slide = await manager.preload(Slide, {
            id: itemId,
            ...dto,
        });

        if (!slide) {
            throw new NotFoundException(`Slide not found`);
        }

        return manager.save(slide);
    }
}