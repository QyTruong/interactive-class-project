import { BadGatewayException, BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { ItemType } from "src/entities/enums/presentation-type.enum";
import { Item } from "src/entities/item.entity";
import { User } from "src/entities/user.entity";
import { DataSource, EntityManager, Repository } from "typeorm";
import { ItemStrategyFactory } from "./strategies/item-strategy.factory";
import { CreateQuestionDto } from "../question/dto/create-question.dto";
import { CloudinaryService } from "src/cloudinary/cloudinary.service";
import { Question } from "src/entities/question.entity";
import { Choice } from "src/entities/choice.entity";
import { Quiz } from "src/entities/quiz.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { UpdateSlideDto } from "./dto/update-slide.dto";
import { Slide } from "src/entities/slide.entity";
import { PresentationItem } from "src/entities/presentationItem.entity";



@Injectable()
export class ItemService {

    constructor(
        @InjectRepository (Quiz) private quizRepo: Repository<Quiz>,
        private dataSource: DataSource,
        private itemStrategyFactory: ItemStrategyFactory,
    ) {}

    async getQuizzes(ownerId: number) {
        return this.quizRepo.find({
            where: {
                item: {
                    owner: {
                        id: ownerId,
                    },
                },
            },
            relations: {
                item: true,
            },
        });
    }
    
    async createItem<T, R>(ownerId: number, type: ItemType, dto: T): Promise<R>{
        return this.dataSource.transaction(async (manager) => {
            const item = manager.create(Item, {
                type,
                owner: {
                    id: ownerId
                },
            })

            await manager.save(item);

            const itemStrategy = this.itemStrategyFactory.get(type);

            const concreteItem = await itemStrategy.create(manager, item, dto);

            const presentationId = (dto as { presentationId?: number })?.presentationId;

            if (presentationId && type === ItemType.SLIDE){
                const countItems = await manager.countBy(PresentationItem, {
                    presentation: {
                        id: presentationId
                    }
                });

                const newPresentationItem = manager.create(PresentationItem, {
                    presentation: {
                        id: presentationId
                    },
                    item: { id: item.id },
                    position: countItems + 1
                });

                await manager.save(newPresentationItem);
            }

            return concreteItem;
        });
    }

    async deleteItem(ownerId: number, itemId: number): Promise<void> {
        return this.dataSource.transaction(async manager => {
            const item = await manager.findOne(Item, {
                where: {
                    id: itemId,
                    owner: {
                        id: ownerId,
                    },
                },
            });
    
            if (!item) {
                throw new NotFoundException("Item not found.");
            }
    
            await manager.remove(item);
        });
    }

    async updateItem<U, R>(id: number, ownerId: number, dto: U): Promise<R>{
        return this.dataSource.transaction(async (manager) => {
            const item = await manager.findOne(Item, {
                where: { 
                    id: id, 
                    owner: { id: ownerId } 
                }
            });

            if (!item) {
                throw new NotFoundException(`Item not found`);
            }

            const itemStrategy = this.itemStrategyFactory.get(item.type);

            const concreteItem = await itemStrategy.update(manager, item.id, dto);

            return concreteItem;
        });
    }
}