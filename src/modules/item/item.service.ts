import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { ItemType } from "src/entities/enums/presentation-type.enum";
import { Item } from "src/entities/item.entity";
import { Presentation } from "src/entities/presentation.entity";
import { User } from "src/entities/user.entity";
import { DataSource, EntityManager, Repository } from "typeorm";
import { ItemStrategyFactory } from "./strategies/item-strategy.factory";
import { PresentationItem } from "src/entities/presentationItem.entity";



@Injectable()
export class ItemService {

    constructor(
        private dataSource: DataSource,
        private itemStrategyFactory: ItemStrategyFactory
    ) {}

    async getPresenation(manager: EntityManager, id: number){
        const presentation = await manager.findOne(Presentation, {
            where: {id: id}
        })

        if (!presentation) {
            throw new NotFoundException("Presentation not found.");
        }
    }

    async createItem<T, R>(ownerId: number, type: ItemType, dto: T): Promise<R>{
        
        return this.dataSource.transaction(async (manager) => {
            const item = manager.create(Item, {
                owner: {id: ownerId} as User, type
            })

            await manager.save(item);

            const itemStrategy = this.itemStrategyFactory.get(type);

            const concreteItem = await itemStrategy.create(manager, item, dto);

            return concreteItem;
        });
    }

}