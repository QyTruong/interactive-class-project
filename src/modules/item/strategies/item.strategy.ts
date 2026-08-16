import { Item } from "src/entities/item.entity";
import { EntityManager } from "typeorm";



export interface ItemStrategy<C, U, R> {
    create(manager: EntityManager, item: Item, dto: C): Promise<R>;
    update(manager: EntityManager, itemId: number, dto: U): Promise<R>;
}