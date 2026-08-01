import { BadGatewayException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Presentation } from "src/entities/presentation.entity";
import { DataSource, EntityManager, In, Repository } from "typeorm";
import { CreatePresentationDto } from "./dto/create-presentation.dto";
import { User } from "src/entities/user.entity";
import { UpdatePresentationDto } from "./dto/update-presentation.dto";
import { UpdatePresentationItemsDto } from "./dto/update-presentation-item.dto";
import { PresentationItem } from "src/entities/presentationItem.entity";
import { Item } from "src/entities/item.entity";
import { ItemType } from "src/entities/enums/presentation-type.enum";
import { Quiz } from "src/entities/quiz.entity";
import { Slide } from "src/entities/slide.entity";
import { PresentationEditorDto } from "./dto/presentation-editor.dto";


@Injectable()
export class PresentationService {
    constructor(
        @InjectRepository(Presentation) private presentationRepo: Repository<Presentation>,
        @InjectRepository(Quiz) private quizRepo: Repository<Quiz>,
        @InjectRepository(Slide) private slideRepo: Repository<Slide>,
        private dataSource: DataSource,
    ) {}

    async findAll(ownerId: number){
        return this.presentationRepo.find({
            where: {
                owner: { id: ownerId }
            }
        })
    }

    async getEditor(id: number, ownerId: number){
        const presentation = await this.presentationRepo
                        .createQueryBuilder("presentation")
                        .leftJoinAndSelect(
                            "presentation.presentationItems",
                            "presentationItem",
                        )
                        .leftJoinAndSelect(
                            "presentationItem.item",
                            "item",
                        )
                        .leftJoinAndMapOne(
                            "item.slide",
                            Slide,
                            "slide",
                            "slide.id = item.id",
                        )
                        .leftJoinAndMapOne(
                            "item.quiz",
                            Quiz,
                            "quiz",
                            "quiz.id = item.id",
                        )
                        .where("presentation.id = :id", { id })
                        .andWhere("presentation.ownerId = :ownerId", { ownerId })
                        .orderBy("presentationItem.position", "ASC")
                        .getOne();

        return presentation;
    }

    async create(createPresentationDto: CreatePresentationDto, ownerId: number){
        
        const presentation = this.presentationRepo.create({
            ...createPresentationDto,owner: { id: ownerId } as User
        })

        return await this.presentationRepo.save(presentation);
    }

    async findOne(id: number){
        const presentation = await this.presentationRepo.findOne({
            where: { id }
        })

        if (!presentation){
            throw new NotFoundException("Presentation is not found")
        }

        return presentation;
    }

    async update(updatePresentationDto: UpdatePresentationDto, id: number){
        const presentation = await this.findOne(id);

        Object.assign(presentation, updatePresentationDto);

        return await this.presentationRepo.save(presentation);
    }

    async delete(id: number){
        const presentation = await this.presentationRepo.softDelete(id);

        if (presentation.affected === 0){
            throw new NotFoundException("Presentation is not found")
        }
    }

    async updatePresentationItems(ownerId: number, presentationId: number, updatePresentationItemsDto: UpdatePresentationItemsDto): Promise<void>{
        await this.dataSource.transaction(async manager => {
            await this.checkPresentation(manager, ownerId, presentationId);

            const currentList = await manager.find(PresentationItem, {
                where: {
                    presentation: { id: presentationId }
                },
                relations: {
                    item: true
                }
            })

            const newList = new Set(updatePresentationItemsDto.itemIds);

            const removeList = currentList.filter(p => !newList.has(p.item.id))
                                    .map(p => p.id);

            if (removeList.length > 0)
                await manager.delete(PresentationItem, removeList);
            

            const currentMap = new Map<number, PresentationItem>(
                currentList.map(p => [p.item.id, p]),
            );

            const saveList: PresentationItem[] = [];

            for (let i = 0; i < updatePresentationItemsDto.itemIds.length; i++){
                const itemId = updatePresentationItemsDto.itemIds[i];

                let presentationItem = currentMap.get(itemId);

                if (!presentationItem) {
                    await this.checkItem(manager, ownerId, itemId);

                    presentationItem = manager.create(PresentationItem, {
                        presentation: {
                            id: presentationId,
                        },
                        item: {
                            id: itemId,
                        },
                    });
                }
    
                const newPosition = i + 1;
    
                if (presentationItem.position !== newPosition) {
                    presentationItem.position = newPosition;
                }
    
                saveList.push(presentationItem);
            }

            await manager.createQueryBuilder()
                        .update(PresentationItem)
                        .set({
                            position: () => "-position",
                        })
                        .where("presentationId = :presentationId", {
                            presentationId,
                        })
                        .execute();

            await manager.save(saveList)
        });
    }

    

    private async checkPresentation(manager: EntityManager, ownerId: number, presentationId: number): Promise<void>{
        const exits = await manager.exists(Presentation, {
            where: { 
                id: presentationId, 
                owner: {
                    id: ownerId
                }
            },
        })

        if (!exits){
            throw new NotFoundException("Presentation not found")
        }
    }

    private async checkItem(manager: EntityManager, ownerId: number, itemId: number): Promise<void>{
        const exits = await manager.exists(Item, {
            where: { 
                id: itemId, 
                owner: {
                    id: ownerId
                }
            },
        })

        if (!exits){
            throw new NotFoundException("Item not found")
        }
    }
}