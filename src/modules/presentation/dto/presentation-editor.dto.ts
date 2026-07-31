import { Presentation } from "src/entities/presentation.entity";
import { PresentationItem } from "src/entities/presentationItem.entity";
import { PresentationStatus } from "src/entities/enums/presentation-status.enum";
import { ItemType } from "src/entities/enums/presentation-type.enum";

export class PresentationEditorItemDto<T> {
    id: number;
    position: number;
    type: ItemType;
    data: T;

    static fromEntity<T>(entity: PresentationItem, data: T): PresentationEditorItemDto<T> {
        const dto = new PresentationEditorItemDto<T>();
        dto.id = entity.item.id;
        dto.position = entity.position;
        dto.type = entity.item.type;
        dto.data = data;

        return dto;
    }
}

export class PresentationEditorDto {
    id: number;
    title: string;
    description: string;
    status: PresentationStatus;
    items: PresentationEditorItemDto<unknown>[];

    static fromEntity(entity: Presentation, items: PresentationEditorItemDto<unknown>[]): PresentationEditorDto {
        const dto = new PresentationEditorDto();
        dto.id = entity.id;
        dto.title = entity.title;
        dto.description = entity.description;
        dto.status = entity.status;
        dto.items = items;

        return dto;
    }
}