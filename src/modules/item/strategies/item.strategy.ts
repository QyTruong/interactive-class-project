import { Item } from "src/entities/item.entity";
import { EntityManager } from "typeorm";



export interface ItemStrategy<T, R> {
    create(manager: EntityManager, item: Item, dto: T): Promise<R>;
}